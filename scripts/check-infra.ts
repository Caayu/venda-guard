/**
 * Verifica a conectividade REAL com PostgreSQL e Redis usando as mesmas
 * variáveis de ambiente das aplicações (`DATABASE_URL` e `REDIS_URL`).
 *
 * Uso: `pnpm infra:check` (lê o `.env` da raiz, se existir).
 *
 * Abre conexões de verdade, executa uma escrita e uma leitura em cada serviço
 * e confere versões e configurações exigidas. Não há simulação: serviço
 * inacessível ou fora do requisito resulta em código de saída 1.
 * Nunca imprime URLs nem credenciais.
 */
import { postgresUrlSchema, redisUrlSchema } from '@vendaguard/config'
import { Redis } from 'ioredis'
import pg from 'pg'
import { z } from 'zod'

// Versões de referência: as mesmas das imagens em compose.yaml e da CI.
const POSTGRES_REFERENCE_MAJOR = 18
// Mínimo aceito para desenvolvimento (Memurai 4 implementa a API do Redis 7).
const REDIS_MINIMUM_MAJOR = 7
const TIMEOUT_MS = 5_000

type Status = 'OK' | 'OK COM RESTRIÇÕES' | 'FALHA' | 'NÃO CONFIGURADO'

interface CheckResult {
  service: string
  status: Status
  details: string[]
}

const valueRowSchema = z.object({ value: z.string() })
const firstValue = (rows: readonly unknown[]): string => valueRowSchema.parse(rows[0]).value

const describeError = (error: unknown): string =>
  error instanceof Error ? `${error.name}: ${error.message}` : String(error)

async function checkPostgres(url: string | undefined): Promise<CheckResult> {
  const service = 'PostgreSQL (DATABASE_URL)'
  if (url === undefined || url === '') {
    return { service, status: 'NÃO CONFIGURADO', details: ['DATABASE_URL ausente'] }
  }
  if (!postgresUrlSchema.safeParse(url).success) {
    return {
      service,
      status: 'FALHA',
      details: ['DATABASE_URL não é uma URL postgresql:// válida'],
    }
  }

  const client = new pg.Client({
    connectionString: url,
    connectionTimeoutMillis: TIMEOUT_MS,
    statement_timeout: TIMEOUT_MS,
  })
  try {
    await client.connect()

    const version = await client.query('SELECT version() AS value')
    const versionText = firstValue(version.rows)
    const versionNum = await client.query("SELECT current_setting('server_version_num') AS value")
    const major = Math.floor(Number(firstValue(versionNum.rows)) / 10_000)

    // Escrita confirmada (COMMIT), leitura e limpeza reais em uma tabela de teste.
    const table = `vendaguard_infra_check_${String(process.pid)}`
    await client.query(`DROP TABLE IF EXISTS ${table}`)
    await client.query(`CREATE TABLE ${table} (value integer NOT NULL)`)
    try {
      await client.query('BEGIN')
      await client.query(`INSERT INTO ${table} (value) VALUES ($1)`, [42])
      await client.query('COMMIT')
      const roundTrip = await client.query(`SELECT value::text AS value FROM ${table}`)
      if (firstValue(roundTrip.rows) !== '42') {
        throw new Error('a leitura não devolveu o valor gravado')
      }
    } finally {
      await client.query(`DROP TABLE IF EXISTS ${table}`)
    }
    const leftover = await client.query('SELECT to_regclass($1)::text AS value', [table])
    if (!z.object({ value: z.null() }).safeParse(leftover.rows[0]).success) {
      throw new Error('a tabela de teste não foi removida')
    }

    const details = [
      `versão: ${versionText}`,
      'escrita e leitura: confirmadas',
      'limpeza dos registros de teste: confirmada',
    ]
    // PGlite é PostgreSQL compilado para WebAssembly (Prisma Postgres Local).
    const isPglite = /emscripten|wasm|emcc/i.test(versionText)

    if (isPglite) {
      details.push(
        'PGlite detectado (Prisma Postgres Local): sessão única compartilhada.',
        'Aceito para desenvolvimento e testes isolados. NÃO serve para testes de concorrência, persistência ou benchmarks.',
      )
      return { service, status: 'OK COM RESTRIÇÕES', details }
    }
    if (major !== POSTGRES_REFERENCE_MAJOR) {
      details.push(
        `versão principal ${String(major)} difere da referência (${String(POSTGRES_REFERENCE_MAJOR)}): benchmarks e a validação final exigem a versão de referência.`,
      )
      return { service, status: 'OK COM RESTRIÇÕES', details }
    }
    return { service, status: 'OK', details }
  } catch (error) {
    return { service, status: 'FALHA', details: [describeError(error)] }
  } finally {
    await client.end().catch(() => undefined)
  }
}

/**
 * Exercita, com comandos reais, as famílias de operações que o BullMQ utiliza
 * (Etapa 11): scripts Lua com cjson/cmsgpack, EVALSHA, transações, listas com
 * movimentação bloqueante, sorted sets, streams e hashes. Serve para comprovar
 * que servidores compatíveis (ex.: Memurai) implementam o que as filas exigem.
 * Não substitui os testes de integração do próprio BullMQ quando ele for adotado.
 */
async function checkQueueOperations(
  redis: Redis,
  prefix: string,
): Promise<{ ok: boolean; details: string[] }> {
  const keys = {
    job: `${prefix}:job`,
    wait: `${prefix}:wait`,
    active: `${prefix}:active`,
    delayed: `${prefix}:delayed`,
    events: `${prefix}:events`,
    counter: `${prefix}:id`,
  }
  const allKeys = Object.values(keys)
  const passed: string[] = []
  let current = ''

  const step = async (name: string, run: () => Promise<unknown>, expected: unknown) => {
    current = name
    const actual = await run()
    if (JSON.stringify(actual) !== JSON.stringify(expected)) {
      throw new Error(`resultado inesperado: ${JSON.stringify(actual)}`)
    }
    passed.push(name)
  }

  const addJobScript = `
    local data = cmsgpack.unpack(cmsgpack.pack({ ARGV[1], tonumber(ARGV[2]) }))
    local id = redis.call('INCR', KEYS[4])
    redis.call('HSET', KEYS[1], 'name', data[1], 'id', id)
    redis.call('ZADD', KEYS[2], data[2], 'job-' .. id)
    redis.call('XADD', KEYS[3], 'MAXLEN', '~', 100, '*', 'event', 'added', 'jobId', id)
    return cjson.encode({ id = id, name = data[1] })`

  try {
    await redis.del(...allKeys)

    await step(
      'EVAL (Lua com cjson e cmsgpack)',
      () =>
        redis.eval(
          addJobScript,
          4,
          keys.job,
          keys.delayed,
          keys.events,
          keys.counter,
          'verificar-loja',
          '1000',
        ),
      '{"id":1,"name":"verificar-loja"}',
    )
    const sha = z.string().parse(await redis.script('LOAD', "return redis.call('ZCARD', KEYS[1])"))
    await step('SCRIPT LOAD + EVALSHA', () => redis.evalsha(sha, 1, keys.delayed), 1)
    await step('HMGET', () => redis.hmget(keys.job, 'name', 'id'), ['verificar-loja', '1'])
    await step('ZRANGEBYSCORE', () => redis.zrangebyscore(keys.delayed, 0, 2000, 'LIMIT', 0, 10), [
      'job-1',
    ])
    await step('BZPOPMIN', () => redis.bzpopmin(keys.delayed, 1), [keys.delayed, 'job-1', '1000'])
    await step(
      'MULTI/EXEC',
      async () =>
        (await redis.multi().lpush(keys.wait, 'job-1').llen(keys.wait).exec())?.map(
          ([, value]) => value,
        ),
      [1, 1],
    )
    await step('LMOVE', () => redis.lmove(keys.wait, keys.active, 'RIGHT', 'LEFT'), 'job-1')
    await step('BLMOVE', () => redis.blmove(keys.active, keys.wait, 'RIGHT', 'LEFT', 1), 'job-1')
    await step('XLEN', () => redis.xlen(keys.events), 1)
    await step(
      'XREAD',
      async () => (await redis.xread('COUNT', 10, 'STREAMS', keys.events, '0'))?.[0]?.[1][0]?.[1],
      ['event', 'added', 'jobId', '1'],
    )
    await step('XTRIM', () => redis.xtrim(keys.events, 'MAXLEN', 0), 1)
    await step('CLIENT SETNAME', () => redis.client('SETNAME', 'vendaguard-infra-check'), 'OK')

    current = 'limpeza'
    await redis.del(...allKeys)
    if ((await redis.exists(...allKeys)) !== 0) throw new Error('chaves de teste remanescentes')

    return {
      ok: true,
      details: [
        `operações exigidas por filas (BullMQ): ${String(passed.length)} de ${String(passed.length)} — ${passed.join(', ')}`,
      ],
    }
  } catch (error) {
    await redis.del(...allKeys).catch(() => undefined)
    return {
      ok: false,
      details: [`operação exigida por filas falhou em "${current}": ${describeError(error)}`],
    }
  }
}

async function checkRedis(url: string | undefined): Promise<CheckResult> {
  const service = 'Redis (REDIS_URL)'
  if (url === undefined || url === '') {
    return { service, status: 'NÃO CONFIGURADO', details: ['REDIS_URL ausente'] }
  }
  if (!redisUrlSchema.safeParse(url).success) {
    return { service, status: 'FALHA', details: ['REDIS_URL não é uma URL redis:// válida'] }
  }

  const redis = new Redis(url, {
    lazyConnect: true,
    connectTimeout: TIMEOUT_MS,
    commandTimeout: TIMEOUT_MS,
    maxRetriesPerRequest: 0,
    retryStrategy: () => null,
  })
  // O ioredis reporta a causa real (ex.: ECONNREFUSED) pelo evento `error`; a
  // promise de `connect()` rejeita apenas com "Connection is closed".
  let connectionError: Error | undefined
  redis.on('error', (error: Error) => {
    connectionError ??= error
  })

  try {
    await redis.connect()

    const info = await redis.info('server')
    const versionText = /^redis_version:(.+)$/m.exec(info)?.[1]?.trim()
    if (versionText === undefined) throw new Error('INFO server não informou redis_version')
    const major = Number(versionText.split('.')[0])

    // Escrita e leitura reais em uma chave temporária com expiração.
    const key = `vendaguard:infra-check:${String(process.pid)}`
    await redis.set(key, '42', 'EX', 10)
    const value = await redis.get(key)
    await redis.del(key)
    if (value !== '42') throw new Error('a leitura não devolveu o valor gravado')
    if ((await redis.exists(key)) !== 0) throw new Error('a chave de teste não foi removida')

    const details = [
      `versão (API): ${versionText}`,
      'escrita e leitura: confirmadas',
      'limpeza dos registros de teste: confirmada',
    ]
    let status: Status = 'OK'

    const queueOperations = await checkQueueOperations(redis, `${key}:fila`)
    details.push(...queueOperations.details)
    if (!queueOperations.ok) status = 'FALHA'

    if (!Number.isFinite(major) || major < REDIS_MINIMUM_MAJOR) {
      details.push(`versão abaixo do mínimo exigido (${String(REDIS_MINIMUM_MAJOR)}.x)`)
      status = 'FALHA'
    }

    // BullMQ (Etapa 11) exige que o Redis nunca descarte chaves.
    const policy = z
      .tuple([z.string(), z.string()])
      .safeParse(await redis.config('GET', 'maxmemory-policy'))
    const policyValue = policy.success ? policy.data[1] : undefined
    if (policyValue !== 'noeviction') {
      details.push(
        `maxmemory-policy é "${String(policyValue)}"; o exigido para filas é "noeviction"`,
      )
      status = 'FALHA'
    } else {
      details.push('maxmemory-policy: noeviction')
    }

    return { service, status, details }
  } catch (error) {
    return { service, status: 'FALHA', details: [describeError(connectionError ?? error)] }
  } finally {
    redis.disconnect()
  }
}

const results = [
  await checkPostgres(process.env['DATABASE_URL']),
  await checkRedis(process.env['REDIS_URL']),
]

for (const result of results) {
  process.stdout.write(`\n[${result.status}] ${result.service}\n`)
  for (const detail of result.details) {
    process.stdout.write(`  - ${detail}\n`)
  }
}

const blocking = results.filter(
  (result) => result.status === 'FALHA' || result.status === 'NÃO CONFIGURADO',
)
process.stdout.write(
  blocking.length === 0
    ? '\nInfraestrutura acessível.\n'
    : `\nInfraestrutura NÃO validada: ${blocking.map((result) => result.service).join(', ')}.\n`,
)
process.exitCode = blocking.length === 0 ? 0 : 1
