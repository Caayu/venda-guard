import {
  nodeEnvSchema,
  parseEnv,
  postgresUrlSchema,
  redisUrlSchema,
  type EnvSource,
} from '@vendaguard/config'
import { z } from 'zod'

/** Configuração privada do worker. Nenhuma destas variáveis existe na web pública. */
export const workerEnvSchema = z.object({
  NODE_ENV: nodeEnvSchema,
  DATABASE_URL: postgresUrlSchema,
  REDIS_URL: redisUrlSchema,
  WORKER_SHUTDOWN_TIMEOUT_MS: z.coerce
    .number({ error: 'deve ser um número inteiro de milissegundos' })
    .int('deve ser um número inteiro de milissegundos')
    .min(1_000, 'mínimo de 1000 ms')
    .max(120_000, 'máximo de 120000 ms')
    .default(10_000),
})

export type WorkerEnv = Readonly<z.output<typeof workerEnvSchema>>

export function loadWorkerEnv(source: EnvSource): WorkerEnv {
  return parseEnv('worker', workerEnvSchema, source)
}
