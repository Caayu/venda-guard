import { parseEnv } from '@vendaguard/config'

import { publicEnvSchema } from './schema'

// Cada variável é referenciada explicitamente: o Next.js só embute no bundle
// acessos estáticos a `process.env.NEXT_PUBLIC_*`.
export const publicEnv = parseEnv('web:public', publicEnvSchema, {
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
})
