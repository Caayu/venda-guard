import { z } from 'zod'

// As mensagens são fixas de propósito: nunca ecoam o valor recebido, que pode
// conter credenciais (URLs de conexão carregam usuário e senha).

export const nodeEnvSchema = z
  .enum(['development', 'test', 'production'], {
    error: 'deve ser development, test ou production',
  })
  .default('development')

export const httpUrlSchema = z.url({
  protocol: /^https?$/,
  error: 'deve ser uma URL http(s) válida',
})

export const postgresUrlSchema = z.url({
  protocol: /^postgres(ql)?$/,
  error: 'deve ser uma URL postgresql:// válida',
})

export const redisUrlSchema = z.url({
  protocol: /^rediss?$/,
  error: 'deve ser uma URL redis:// ou rediss:// válida',
})
