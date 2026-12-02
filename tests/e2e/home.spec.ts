import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

import { trackPageIssues } from './support/page-issues.ts'

// Cada teste roda nos projetos desktop e mobile definidos em playwright.config.ts.

test.describe('página inicial', () => {
  test('apresenta o produto com estrutura semântica', async ({ page }) => {
    await page.goto('/')

    await expect(page.getByRole('heading', { level: 1, name: 'VendaGuard' })).toBeVisible()
    await expect(page.getByRole('heading')).toHaveCount(1)
    await expect(page.getByRole('main')).toContainText(
      'Monitoramento da capacidade de venda de lojas virtuais',
    )
    await expect(page.getByRole('banner')).toContainText('VendaGuard')
    await expect(page.getByRole('contentinfo')).toBeVisible()
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
  })

  test('expõe a metadata essencial', async ({ page }) => {
    await page.goto('/')

    await expect(page).toHaveTitle(/^VendaGuard — /)
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      'content',
      /monitora a jornada de compra de lojas virtuais/,
    )
    await expect(page.locator('meta[name="viewport"]')).toHaveAttribute(
      'content',
      /width=device-width/,
    )
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /^https?:\/\//)
    await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', /icon\.svg/)
  })

  test(
    'carrega sem erros de console, exceções ou falhas de rede',
    { tag: '@engines' },
    async ({ page }) => {
      const issues = trackPageIssues(page)

      const response = await page.goto('/', { waitUntil: 'networkidle' })

      expect(response?.status()).toBe(200)
      expect(issues).toEqual([])
    },
  )

  test('não apresenta overflow horizontal', { tag: '@engines' }, async ({ page }) => {
    await page.goto('/')

    const { scrollWidth, clientWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }))

    expect(scrollWidth).toBeLessThanOrEqual(clientWidth)
  })

  test(
    'não possui violações de acessibilidade detectáveis pelo axe',
    { tag: '@engines' },
    async ({ page }) => {
      await page.goto('/')

      const results = await new AxeBuilder({ page }).analyze()

      expect(
        results.violations.map((violation) => `${violation.id} (${String(violation.impact)})`),
      ).toEqual([])
    },
  )
})

test.describe('rota inexistente', () => {
  test('responde 404 com a página de erro do site', async ({ page }) => {
    const response = await page.goto('/rota-que-nao-existe')

    expect(response?.status()).toBe(404)
    await expect(page).toHaveTitle('Página não encontrada · VendaGuard')
    await expect(
      page.getByRole('heading', { level: 1, name: 'Página não encontrada' }),
    ).toBeVisible()
    await expect(page.getByRole('banner')).toContainText('VendaGuard')
  })

  test('permite voltar para a página inicial', async ({ page }) => {
    await page.goto('/rota-que-nao-existe')

    await page.getByRole('link', { name: 'Voltar para a página inicial' }).click()

    await expect(page).toHaveURL('/')
    await expect(page.getByRole('heading', { level: 1, name: 'VendaGuard' })).toBeVisible()
  })

  test(
    'não possui violações de acessibilidade detectáveis pelo axe',
    { tag: '@engines' },
    async ({ page }) => {
      await page.goto('/rota-que-nao-existe')

      const results = await new AxeBuilder({ page }).analyze()

      expect(
        results.violations.map((violation) => `${violation.id} (${String(violation.impact)})`),
      ).toEqual([])
    },
  )
})

// O site ainda não tem tema escuro (a estrutura de tokens permite criá-lo, mas ele
// não foi implementado): todas as páginas devem permanecer no tema claro, com o fundo
// --color-canvas, e legíveis mesmo quando o sistema do visitante prefere o escuro.
test.describe('com preferência de tema escuro no sistema', () => {
  test.use({ colorScheme: 'dark' })

  for (const path of ['/', '/rota-que-nao-existe']) {
    test(`${path} mantém fundo claro e contraste suficiente`, async ({ page }) => {
      await page.goto(path)

      await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(245, 247, 251)')

      const contrast = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze()
      expect(contrast.violations).toEqual([])
      // Garante que o axe de fato avaliou o contraste dos textos da página.
      expect(contrast.passes.map((rule) => rule.id)).toContain('color-contrast')
    })
  }
})
