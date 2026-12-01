import { httpUrlSchema, nodeEnvSchema, postgresUrlSchema } from '@vendaguard/config'
import { z } from 'zod'

/** Configuração pública: embutida no bundle e visível para qualquer visitante. */
export const publicEnvSchema = z.object({
  NEXT_PUBLIC_APP_URL: httpUrlSchema,
})

/** Configuração privada da aplicação web: existe somente no servidor. */
export const serverEnvSchema = z.object({
  NODE_ENV: nodeEnvSchema,
  DATABASE_URL: postgresUrlSchema,
})

export type PublicEnv = z.output<typeof publicEnvSchema>
export type ServerEnv = z.output<typeof serverEnvSchema>
