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
