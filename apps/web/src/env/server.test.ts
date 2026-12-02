import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Simula o ambiente de servidor do React, no qual `server-only` é um módulo vazio.
// A proteção real contra importação por código client é verificada em
// `server.client-guard.test.ts`.
vi.mock('server-only', () => ({}))

describe('env/server em ambiente de servidor', () => {
  beforeEach(() => {
    vi.resetModules()
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('expõe a configuração privada validada a partir de process.env', async () => {
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('DATABASE_URL', 'postgresql://app:senha@db.internal:5432/vendaguard')
    vi.stubEnv('DESIGN_GALLERY', undefined)

    const { serverEnv } = await import('./server')

    expect(serverEnv).toEqual({
      NODE_ENV: 'production',
      DATABASE_URL: 'postgresql://app:senha@db.internal:5432/vendaguard',
      DESIGN_GALLERY: 'disabled',
    })
  })

  it('a instrumentação de boot falha quando a configuração privada é inválida', async () => {
    vi.stubEnv('DATABASE_URL', 'mysql://root@localhost/app')
    const { register } = await import('../instrumentation')

    await expect(register()).rejects.toThrow(
      /DATABASE_URL: deve ser uma URL postgresql:\/\/ válida/,
    )
  })

  it('a instrumentação de boot conclui com configuração válida', async () => {
    vi.stubEnv('DATABASE_URL', 'postgresql://app:senha@db.internal:5432/vendaguard')
    const { register } = await import('../instrumentation')

    await expect(register()).resolves.toBeUndefined()
  })

  it('falha ao carregar quando DATABASE_URL está ausente', async () => {
    vi.stubEnv('DATABASE_URL', undefined)

    await expect(import('./server')).rejects.toThrow(
      /DATABASE_URL: obrigatória, mas ausente ou vazia/,
    )
  })
})
