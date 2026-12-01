import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

describe('env/public', () => {
  beforeEach(() => {
    vi.resetModules()
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('expõe somente a configuração pública, mesmo com secrets no ambiente', async () => {
    vi.stubEnv('NEXT_PUBLIC_APP_URL', 'https://vendaguard.example')
    vi.stubEnv('DATABASE_URL', 'postgresql://app:senha-privada@db.internal:5432/vendaguard')

    const { publicEnv } = await import('./public')

    expect(publicEnv).toEqual({ NEXT_PUBLIC_APP_URL: 'https://vendaguard.example' })
  })

  it('falha ao carregar quando NEXT_PUBLIC_APP_URL está ausente', async () => {
    vi.stubEnv('NEXT_PUBLIC_APP_URL', undefined)

    await expect(import('./public')).rejects.toThrow(
      /NEXT_PUBLIC_APP_URL: obrigatória, mas ausente ou vazia/,
    )
  })
})
