// `server-only` faz o build falhar se este módulo for importado, direta ou
// indiretamente, por um Client Component. Secrets nunca chegam ao navegador.
import 'server-only'

import { parseEnv } from '@vendaguard/config'

import { serverEnvSchema } from './schema'

export const serverEnv = parseEnv('web:server', serverEnvSchema, process.env)
