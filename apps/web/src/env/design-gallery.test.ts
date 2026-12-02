import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Ambiente de servidor do React, no qual `server-only` é um módulo vazio.
vi.mock('server-only', () => ({}))

describe('isDesignGalleryEnabled (ambiente real do processo)', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.stubEnv('DATABASE_URL', 'postgresql://app:senha@127.0.0.1:5432/vendaguard')
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('fica desligada no build de produção sem DESIGN_GALLERY', async () => {
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('NEXT_PUBLIC_APP_URL', 'http://localhost:3000')
    vi.stubEnv('DESIGN_GALLERY', undefined)

    const { isDesignGalleryEnabled } = await import('./design-gallery')

    expect(isDesignGalleryEnabled()).toBe(false)
  })

  it('liga com DESIGN_GALLERY=enabled em endereço local', async () => {
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('NEXT_PUBLIC_APP_URL', 'http://127.0.0.1:3101')
    vi.stubEnv('DESIGN_GALLERY', 'enabled')

    const { isDesignGalleryEnabled } = await import('./design-gallery')

    expect(isDesignGalleryEnabled()).toBe(true)
  })

  it('continua desligada em domínio público mesmo com a variável ligada', async () => {
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('NEXT_PUBLIC_APP_URL', 'https://vendaguard.com.br')
    vi.stubEnv('DESIGN_GALLERY', 'enabled')

    const { isDesignGalleryEnabled } = await import('./design-gallery')

    expect(isDesignGalleryEnabled()).toBe(false)
  })
})
