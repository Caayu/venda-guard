import { expect, test } from '@playwright/test'

// Comportamento HTTP do servidor: independe de navegador e viewport, então roda
// uma única vez, no projeto `http` de playwright.config.ts.

test.describe('liveness', () => {
  test('GET /api/health/live responde ok, sem cache e sem detalhes internos', async ({
    request,
  }) => {
    const response = await request.get('/api/health/live')

    expect(response.status()).toBe(200)
    expect(response.headers()['cache-control']).toBe('no-store')
    expect(await response.json()).toEqual({ status: 'ok' })
  })
})

test.describe('headers de segurança', () => {
  for (const path of ['/', '/api/health/live', '/rota-que-nao-existe']) {
    test(`presentes em ${path}`, async ({ request }) => {
      const headers = (await request.get(path)).headers()

      expect(headers['x-content-type-options']).toBe('nosniff')
      expect(headers['x-frame-options']).toBe('DENY')
      expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin')
      expect(headers['cross-origin-opener-policy']).toBe('same-origin')
      expect(headers['strict-transport-security']).toBe('max-age=63072000; includeSubDomains')
      expect(headers['permissions-policy']).toContain('camera=()')
      expect(headers['x-powered-by']).toBeUndefined()

      const csp = headers['content-security-policy'] ?? ''
      expect(csp).toContain("default-src 'self'")
      expect(csp).toContain("object-src 'none'")
      expect(csp).toContain("base-uri 'self'")
      expect(csp).toContain("frame-ancestors 'none'")
      // 'unsafe-eval' só é permitido no servidor de desenvolvimento.
      expect(csp).not.toContain('unsafe-eval')
    })
  }
})

// O servidor deste projeto usa a configuração de uma implantação pública
// (DESIGN_GALLERY desligada). Nenhuma rota da galeria interna pode ser servida.
const galleryPaths = [
  '/design-system',
  '/design-system/',
  '/design-system?pagina=2',
  '/design-system/identidade',
  '/design-system/fundamentos',
  '/design-system/componentes',
  '/design-system/monitoramento',
  '/design-system/composicao?incidentes=resolvidos',
  '/design-system/textos-longos',
  '/design-system/secao-inexistente',
]

test.describe('galeria do design system no servidor público', () => {
  for (const path of galleryPaths) {
    test(`${path} responde 404 sem expor o conteúdo da galeria`, async ({ request }) => {
      const response = await request.get(path)
      const body = await response.text()

      expect(response.status()).toBe(404)
      expect(body).toContain('Página não encontrada')
      expect(body).not.toContain('Componentes de monitoramento')
      expect(body).not.toContain('Dados demonstrativos')
      expect(body).not.toContain('Seções da galeria')
      expect(body).toMatch(/<meta name="robots" content="noindex"/)
    })
  }
})
