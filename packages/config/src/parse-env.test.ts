import { describe, expect, it } from 'vitest'
import { z } from 'zod'

import { EnvValidationError, parseEnv } from './parse-env.ts'
import { httpUrlSchema, nodeEnvSchema, postgresUrlSchema, redisUrlSchema } from './schemas.ts'

const schema = z.object({
  NODE_ENV: nodeEnvSchema,
  DATABASE_URL: postgresUrlSchema,
  PORT: z.coerce.number().int().min(1).default(3000),
})

const validSource = {
  NODE_ENV: 'production',
  DATABASE_URL: 'postgresql://user:s3cr3t-p4ss@db.internal:5432/app',
  PORT: '8080',
}

function captureError(run: () => unknown): EnvValidationError {
  try {
    run()
  } catch (error) {
    if (error instanceof EnvValidationError) {
      return error
    }
    throw error
  }
  throw new Error('era esperado um EnvValidationError, mas nada foi lançado')
}

describe('parseEnv', () => {
  it('retorna valores validados e convertidos para os tipos do schema', () => {
    expect(parseEnv('teste', schema, validSource)).toEqual({
      NODE_ENV: 'production',
      DATABASE_URL: 'postgresql://user:s3cr3t-p4ss@db.internal:5432/app',
      PORT: 8080,
    })
  })

  it('aplica os defaults do schema quando a variável opcional está ausente', () => {
    const env = parseEnv('teste', schema, { DATABASE_URL: validSource.DATABASE_URL })

    expect(env.NODE_ENV).toBe('development')
    expect(env.PORT).toBe(3000)
  })

  it('descarta variáveis não declaradas no schema', () => {
    const env = parseEnv('teste', schema, {
      ...validSource,
      AWS_SECRET_ACCESS_KEY: 'nao-declarada',
    })

    expect(Object.keys(env).sort()).toEqual(['DATABASE_URL', 'NODE_ENV', 'PORT'])
  })

  it('retorna um objeto imutável', () => {
    const env = parseEnv('teste', schema, validSource)

    expect(Object.isFrozen(env)).toBe(true)
  })

  it('rejeita variável obrigatória ausente, identificando-a pelo nome', () => {
    const error = captureError(() => parseEnv('teste', schema, { NODE_ENV: 'production' }))

    expect(error.scope).toBe('teste')
    expect(error.issues).toEqual([
      { variable: 'DATABASE_URL', message: 'obrigatória, mas ausente ou vazia' },
    ])
  })

  it('trata string vazia como variável ausente', () => {
    const error = captureError(() => parseEnv('teste', schema, { DATABASE_URL: '' }))

    expect(error.issues).toEqual([
      { variable: 'DATABASE_URL', message: 'obrigatória, mas ausente ou vazia' },
    ])
  })

  it('reporta todas as variáveis inválidas de uma só vez', () => {
    const error = captureError(() =>
      parseEnv('teste', schema, {
        NODE_ENV: 'staging',
        DATABASE_URL: 'http://example.com',
        PORT: '0',
      }),
    )

    expect(error.issues.map((issue) => issue.variable).sort()).toEqual([
      'DATABASE_URL',
      'NODE_ENV',
      'PORT',
    ])
    expect(error.message).toContain('Configuração de ambiente inválida (teste)')
  })

  it('reporta regras que envolvem mais de uma variável sem atribuí-las a um nome', () => {
    const crossFieldSchema = z
      .object({ SMTP_USER: z.string().optional(), SMTP_PASSWORD: z.string().optional() })
      .refine((env) => (env.SMTP_USER === undefined) === (env.SMTP_PASSWORD === undefined), {
        error: 'SMTP_USER e SMTP_PASSWORD devem ser definidas em conjunto',
      })

    const error = captureError(() => parseEnv('teste', crossFieldSchema, { SMTP_USER: 'app' }))

    expect(error.issues).toEqual([
      { variable: '(raiz)', message: 'SMTP_USER e SMTP_PASSWORD devem ser definidas em conjunto' },
    ])
  })

  it('nunca inclui o valor recebido na mensagem ou nos detalhes do erro', () => {
    const secret = 'valor-secreto-que-nao-pode-aparecer'
    const error = captureError(() =>
      parseEnv('teste', schema, {
        NODE_ENV: secret,
        DATABASE_URL: `mysql://root:${secret}@db.internal/app`,
        PORT: secret,
      }),
    )

    expect(error.issues).toHaveLength(3)
    expect(error.message).not.toContain(secret)
    expect(JSON.stringify(error.issues)).not.toContain(secret)
  })
})

describe('schemas de URL', () => {
  it.each(['postgresql://u:p@localhost:5432/db', 'postgres://u:p@localhost/db'])(
    'postgresUrlSchema aceita %s',
    (url) => {
      expect(postgresUrlSchema.safeParse(url).success).toBe(true)
    },
  )

  it.each(['http://localhost:5432/db', 'redis://localhost:6379', 'localhost:5432', ''])(
    'postgresUrlSchema rejeita %j',
    (url) => {
      expect(postgresUrlSchema.safeParse(url).success).toBe(false)
    },
  )

  it.each(['redis://:senha@localhost:6379', 'rediss://cache.internal:6380/0'])(
    'redisUrlSchema aceita %s',
    (url) => {
      expect(redisUrlSchema.safeParse(url).success).toBe(true)
    },
  )

  it.each(['http://localhost:6379', 'postgresql://localhost/db', 'localhost:6379'])(
    'redisUrlSchema rejeita %j',
    (url) => {
      expect(redisUrlSchema.safeParse(url).success).toBe(false)
    },
  )

  it.each(['https://vendaguard.example', 'http://localhost:3000'])(
    'httpUrlSchema aceita %s',
    (url) => {
      expect(httpUrlSchema.safeParse(url).success).toBe(true)
    },
  )

  it.each(['javascript:alert(1)', 'ftp://example.com', 'vendaguard.example', '/caminho'])(
    'httpUrlSchema rejeita %j',
    (url) => {
      expect(httpUrlSchema.safeParse(url).success).toBe(false)
    },
  )
})
