import { describe, expect, it } from 'vitest'

import { canServeDesignGallery } from './design-gallery-policy'

describe('política de acesso à galeria do design system', () => {
  it('nunca é servida em endereço público, mesmo com a variável ligada', () => {
    for (const nodeEnv of ['production', 'development', 'test'] as const) {
      expect(
        canServeDesignGallery({ nodeEnv, flag: 'enabled', appUrl: 'https://vendaguard.com.br' }),
      ).toBe(false)
    }
  })

  it('não trata como loopback um domínio que apenas começa com localhost', () => {
    expect(
      canServeDesignGallery({
        nodeEnv: 'production',
        flag: 'enabled',
        appUrl: 'https://localhost.vendaguard.com.br',
      }),
    ).toBe(false)
  })

  it('fica bloqueada no build de produção local sem opt-in explícito', () => {
    expect(
      canServeDesignGallery({
        nodeEnv: 'production',
        flag: 'disabled',
        appUrl: 'http://localhost:3000',
      }),
    ).toBe(false)
  })

  it('é servida no build de produção local com DESIGN_GALLERY=enabled', () => {
    for (const appUrl of ['http://localhost:3000', 'http://127.0.0.1:3100', 'http://[::1]:3000']) {
      expect(canServeDesignGallery({ nodeEnv: 'production', flag: 'enabled', appUrl })).toBe(true)
    }
  })

  it('é servida no servidor de desenvolvimento local por padrão', () => {
    expect(
      canServeDesignGallery({
        nodeEnv: 'development',
        flag: 'disabled',
        appUrl: 'http://app.localhost:3000',
      }),
    ).toBe(true)
  })
})
