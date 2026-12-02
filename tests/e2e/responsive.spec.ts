import { expect, test, type Page } from '@playwright/test'

// Varredura de larguras em todas as rotas da galeria (todos os componentes, inclusive textos
// longos em português) e na página pública. Roda no projeto `responsive`, servidor `gallery`.
//
// Zoom de 200%: pelo critério 1.4.10 (Reflow) do WCAG, ampliar 200% uma janela de 1280 px
// equivale a uma viewport de 640 px CSS; 400% equivale a 320 px. As duas larguras estão na
// lista abaixo e são verificadas da mesma forma.

const widths = [320, 390, 640, 768, 1024, 1440, 1920, 2560]
const pages = [
  '/',
  '/design-system',
  '/design-system/identidade',
  '/design-system/fundamentos',
  '/design-system/componentes',
  '/design-system/monitoramento',
  '/design-system/composicao',
  '/design-system/textos-longos',
]
const dialogPage = '/design-system/componentes'

/**
 * Elementos interativos visíveis fora de regiões com rolagem horizontal intencional
 * (tabelas e listas de abas), com o retângulo de cada um.
 */
async function interactiveRects(page: Page) {
  return page
    .locator('a[href], button, input, select, textarea, summary, [role="tab"]')
    .evaluateAll((elements) =>
      elements
        .filter(
          (element) => !element.closest('[role="region"][tabindex], [role="tablist"], .sr-only'),
        )
        .map((element) => {
          const target =
            element instanceof HTMLInputElement &&
            (element.type === 'checkbox' || element.type === 'radio')
              ? (element.closest('label') ?? element)
              : element
          const rect = target.getBoundingClientRect()
          return {
            name: (element.getAttribute('aria-label') ?? element.textContent).trim().slice(0, 40),
            left: rect.left,
            right: rect.right,
            top: rect.top + window.scrollY,
            bottom: rect.bottom + window.scrollY,
            width: rect.width,
            height: rect.height,
          }
        })
        .filter((rect) => rect.width > 0 && rect.height > 0),
    )
}

for (const width of widths) {
  test.describe(`${String(width)} px`, () => {
    test.use({ viewport: { width, height: 900 } })

    for (const path of pages) {
      test(`${path}: sem overflow horizontal, cortes ou sobreposições`, async ({ page }) => {
        await page.goto(path, { waitUntil: 'networkidle' })

        const { scrollWidth, clientWidth } = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
        }))
        expect(scrollWidth, 'overflow horizontal').toBeLessThanOrEqual(clientWidth)

        const rects = await interactiveRects(page)
        expect(rects.length).toBeGreaterThan(0)

        const clipped = rects.filter((rect) => rect.left < -0.5 || rect.right > clientWidth + 0.5)
        expect(
          clipped.map((rect) => rect.name),
          'controles cortados',
        ).toEqual([])

        const overlapping: string[] = []
        for (let i = 0; i < rects.length; i++) {
          for (let j = i + 1; j < rects.length; j++) {
            const a = rects[i]
            const b = rects[j]
            if (a === undefined || b === undefined) continue
            const overlapX = Math.min(a.right, b.right) - Math.max(a.left, b.left)
            const overlapY = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)
            // Tolerância de 1 px para bordas que se tocam.
            if (overlapX > 1 && overlapY > 1) overlapping.push(`${a.name} × ${b.name}`)
          }
        }
        expect(overlapping, 'controles sobrepostos').toEqual([])
      })
    }

    test('diálogo cabe na tela e todas as ações ficam alcançáveis', async ({ page }) => {
      await page.goto(dialogPage)

      await page.getByRole('button', { name: 'Editar destinatários' }).click()
      const dialog = page.getByRole('dialog', { name: 'Destinatários dos alertas' })
      await expect(dialog).toBeVisible()

      const box = await dialog.boundingBox()
      expect(box).not.toBeNull()
      if (box === null) return
      expect(box.x).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width).toBeLessThanOrEqual(width)

      for (const name of ['Fechar', 'Cancelar', 'Salvar destinatários']) {
        const action = dialog.getByRole('button', { name })
        await action.scrollIntoViewIfNeeded()
        await expect(action).toBeInViewport()
      }
    })
  })
}

test.describe('altura reduzida (paisagem em celular)', () => {
  test.use({ viewport: { width: 740, height: 360 } })

  test('diálogo rola por dentro sem esconder ações', async ({ page }) => {
    await page.goto(dialogPage)

    await page.getByRole('button', { name: 'Editar destinatários' }).click()
    const dialog = page.getByRole('dialog', { name: 'Destinatários dos alertas' })
    const box = await dialog.boundingBox()
    expect(box?.height ?? Infinity).toBeLessThanOrEqual(360)

    const save = dialog.getByRole('button', { name: 'Salvar destinatários' })
    await save.scrollIntoViewIfNeeded()
    await expect(save).toBeInViewport()
  })
})
