import { EnvValidationError } from '@vendaguard/config'
import { describe, expect, it } from 'vitest'

import { loadWorkerEnv } from './env.ts'

const validSource = {
  NODE_ENV: 'production',
  DATABASE_URL: 'postgresql://worker:senha@db.internal:5432/vendaguard',
  REDIS_URL: 'redis://:senha@cache.internal:6379',
  WORKER_SHUTDOWN_TIMEOUT_MS: '15000',
}

describe('loadWorkerEnv', () => {
  it('aceita um ambiente válido e converte o prazo para número', () => {
    expect(loadWorkerEnv(validSource)).toEqual({
      NODE_ENV: 'production',
      DATABASE_URL: 'postgresql://worker:senha@db.internal:5432/vendaguard',
      REDIS_URL: 'redis://:senha@cache.internal:6379',
      WORKER_SHUTDOWN_TIMEOUT_MS: 15_000,
    })
  })

  it('usa 10 segundos como prazo padrão de encerramento', () => {
    const withoutTimeout = { ...validSource, WORKER_SHUTDOWN_TIMEOUT_MS: undefined }

    expect(loadWorkerEnv(withoutTimeout).WORKER_SHUTDOWN_TIMEOUT_MS).toBe(10_000)
  })

  it.each(['DATABASE_URL', 'REDIS_URL'] as const)('rejeita a ausência de %s', (variable) => {
    const source = { ...validSource, [variable]: undefined }

    expect(() => loadWorkerEnv(source)).toThrow(
      new RegExp(`${variable}: obrigatória, mas ausente ou vazia`),
    )
  })

  it('rejeita REDIS_URL com protocolo incorreto', () => {
    expect(() =>
      loadWorkerEnv({ ...validSource, REDIS_URL: 'http://cache.internal:6379' }),
    ).toThrow(/REDIS_URL: deve ser uma URL redis:\/\/ ou rediss:\/\/ válida/)
  })

  it.each([
    ['abc', 'não numérico'],
    ['999', 'abaixo do mínimo'],
    ['120001', 'acima do máximo'],
    ['1500.5', 'não inteiro'],
  ])('rejeita prazo de encerramento %j (%s)', (value) => {
    expect(() => loadWorkerEnv({ ...validSource, WORKER_SHUTDOWN_TIMEOUT_MS: value })).toThrow(
      EnvValidationError,
    )
  })
})
