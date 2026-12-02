import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Locator, type Page } from '@playwright/test'

import { trackPageIssues } from './support/page-issues.ts'

// Galeria do design system, servida pelo servidor `gallery` (DESIGN_GALLERY=enabled).
// Roda nos projetos gallery-desktop e gallery-mobile.

const path = '/design-system'

async function openGallery(page: Page) {
  await page.goto(path)
  await expect(page.getByRole('heading', { level: 1, name: 'Design system' })).toBeVisible()
}

/** Indica se o elemento com foco está dentro do contêiner. */
function focusedIsInside(container: Locator) {
  return container.evaluate((element) => element.contains(document.activeElement))
}

test.describe('galeria: carregamento e acessibilidade', () => {
  test('carrega sem erros de console, exceções ou falhas de rede', async ({ page }) => {
    const issues = trackPageIssues(page)

    const response = await page.goto(path, { waitUntil: 'networkidle' })

    expect(response?.status()).toBe(200)
    expect(issues).toEqual([])
  })

  test('não é indexável', async ({ page }) => {
    await openGallery(page)

    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
  })

  test('não possui violações detectáveis pelo axe', async ({ page }) => {
    await openGallery(page)

    const results = await new AxeBuilder({ page }).analyze()

    expect(
      results.violations.map((violation) => `${violation.id} (${String(violation.impact)})`),
    ).toEqual([])
  })

  test('todo elemento interativo tem nome acessível', async ({ page }) => {
    await openGallery(page)

    const unnamed = await page
      .locator('button, a[href], input, select, textarea, summary, [role="tab"]')
      .evaluateAll((elements) =>
        elements
          .filter((element) => {
            const labelledBy = element.getAttribute('aria-labelledby')
            const control =
              element instanceof HTMLInputElement ||
              element instanceof HTMLSelectElement ||
              element instanceof HTMLTextAreaElement
                ? element
                : null
            const name =
              element.getAttribute('aria-label') ??
              (labelledBy === null ? null : document.getElementById(labelledBy)?.textContent) ??
              (control === null
                ? element.textContent
                : Array.from(control.labels ?? [], (label) => label.textContent).join(' '))
            return name.trim() === ''
          })
          .map((element) => element.outerHTML.slice(0, 120)),
      )

    expect(unnamed).toEqual([])
  })

  test('alvos de interação têm pelo menos 24 × 24 px', async ({ page }) => {
    await openGallery(page)

    // Exceção do critério 2.5.8: links dentro de frases (trilha de navegação, texto corrido).
    const small = await page
      .locator(
        'main button, main [role="tab"], main summary, main select, main input, main nav[aria-label="Paginação"] a',
      )
      .evaluateAll((elements) =>
        elements
          .filter((element) => {
            const target =
              element instanceof HTMLInputElement &&
              (element.type === 'checkbox' || element.type === 'radio')
                ? (element.closest('label') ?? element)
                : element
            const rect = target.getBoundingClientRect()
            return rect.width > 0 && (rect.width < 24 || rect.height < 24)
          })
          .map((element) => element.outerHTML.slice(0, 120)),
      )

    expect(small).toEqual([])
  })
})

test.describe('galeria: botões', () => {
  test('botão em carregamento fica desabilitado, ocupado e informa o progresso', async ({
    page,
  }) => {
    await openGallery(page)

    const loading = page.getByRole('button', { name: 'Salvando…' })
    await expect(loading).toBeDisabled()
    await expect(loading).toHaveAttribute('aria-busy', 'true')

    const disabled = page.getByRole('button', { name: 'Salvar alterações' })
    await expect(disabled).toBeDisabled()
    await expect(disabled).not.toHaveAttribute('aria-busy')
  })

  test('controles primários têm 44 px de altura em telas pequenas', async ({ page }, testInfo) => {
    test.skip(
      testInfo.project.name !== 'gallery-mobile',
      'A preferência de 44 × 44 px vale para a interface móvel; no desktop o mínimo é 24 px.',
    )
    await openGallery(page)

    for (const name of ['Iniciar verificação', 'Exportar relatório', 'Pausar alertas']) {
      const box = await page.getByRole('button', { name, exact: true }).first().boundingBox()
      expect(box?.height, name).toBeGreaterThanOrEqual(44)
    }
  })
})

test.describe('galeria: formulários', () => {
  test('campos são ligados ao rótulo, à dica e ao erro', async ({ page }) => {
    await openGallery(page)

    const url = page.getByLabel('Endereço da loja')
    await expect(url).toHaveAttribute('type', 'url')
    await expect(url).toHaveAccessibleDescription(/Inclua https:\/\//)
    await expect(url).not.toHaveAttribute('aria-invalid')

    const email = page.getByLabel('E-mail para alertas')
    await expect(email).toHaveAttribute('aria-invalid', 'true')
    await expect(email).toHaveAccessibleDescription(
      'Informe um e-mail completo, como nome@empresa.com.br.',
    )

    await expect(page.getByLabel('Observação interna (opcional)')).not.toHaveAttribute('required')
    await expect(page.getByLabel('Plano atual')).toBeDisabled()
  })

  test('select nativo aceita escolha pelo teclado', async ({ page }) => {
    await openGallery(page)

    const select = page.getByLabel('Frequência de verificação')
    await expect(select).toHaveValue('15')
    await select.focus()
    await page.keyboard.press('ArrowDown')

    await expect(select).toHaveValue('60')
  })

  test('radio, checkbox e switch respondem ao teclado', async ({ page }) => {
    await openGallery(page)

    const group = page.getByRole('group', { name: 'Canal de alerta' })
    await group.getByRole('radio', { name: 'E-mail' }).focus()
    await page.keyboard.press('ArrowDown')
    await expect(group.getByRole('radio', { name: 'WhatsApp' })).toBeChecked()
    await expect(group.getByRole('radio', { name: 'SMS' })).toBeDisabled()

    const checkbox = page.getByRole('checkbox', {
      name: 'Avisar quando um incidente for resolvido',
    })
    await checkbox.focus()
    await page.keyboard.press('Space')
    await expect(checkbox).toBeChecked()

    const toggle = page.getByRole('switch', { name: 'Pausar alertas desta loja' })
    await expect(toggle).not.toBeChecked()
    await toggle.focus()
    await page.keyboard.press('Space')
    await expect(toggle).toBeChecked()
  })
})

test.describe('galeria: sobreposições', () => {
  test('diálogo prende o foco, fecha com Escape e devolve o foco', async ({ page }) => {
    await openGallery(page)

    const trigger = page.getByRole('button', { name: 'Pausar monitoramento', exact: true }).first()
    await trigger.click()

    const dialog = page.getByRole('dialog', { name: 'Pausar o monitoramento?' })
    await expect(dialog).toBeVisible()
    await expect(dialog).toHaveAccessibleDescription(/Nenhuma verificação será feita/)
    // A ação mais segura recebe o foco inicial.
    await expect(dialog.getByRole('button', { name: 'Continuar monitorando' })).toBeFocused()

    // Percorre todos os elementos focáveis duas vezes, nos dois sentidos: o foco nunca sai.
    for (const key of ['Tab', 'Tab', 'Tab', 'Tab', 'Tab', 'Shift+Tab', 'Shift+Tab', 'Shift+Tab']) {
      await page.keyboard.press(key)
      expect(await focusedIsInside(dialog), `foco fora do diálogo após ${key}`).toBe(true)
    }

    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(trigger).toBeFocused()
  })

  test('ações do rodapé fecham o diálogo e devolvem o foco', async ({ page }) => {
    await openGallery(page)

    const trigger = page.getByRole('button', { name: 'Editar destinatários' })
    await trigger.click()
    const dialog = page.getByRole('dialog', { name: 'Destinatários dos alertas' })
    await dialog.getByLabel('E-mail').fill('equipe@loja.example')
    await dialog.getByRole('button', { name: 'Salvar destinatários' }).click()

    await expect(dialog).toBeHidden()
    await expect(trigger).toBeFocused()
  })

  test('a página ao fundo fica inerte enquanto o diálogo está aberto', async ({ page }) => {
    await openGallery(page)

    await page.getByRole('button', { name: 'Editar destinatários' }).click()
    await expect(page.getByRole('dialog', { name: 'Destinatários dos alertas' })).toBeVisible()

    // Fora do diálogo modal, nada recebe foco, nem por script, e a página não rola.
    const outsideTookFocus = await page
      .getByRole('button', { name: 'Iniciar verificação' })
      .evaluate((button) => {
        button.focus()
        return document.activeElement === button
      })
    expect(outsideTookFocus).toBe(false)
    await expect(page.locator('html')).toHaveCSS('overflow', 'hidden')
  })

  test('menu suspenso navega com setas, fecha com Escape e devolve o foco', async ({ page }) => {
    await openGallery(page)

    const trigger = page.getByRole('button', { name: 'Ações do monitor', exact: true })
    await trigger.focus()
    await page.keyboard.press('Enter')

    const menu = page.getByRole('menu')
    await expect(menu).toBeVisible()
    await expect(menu.getByRole('menuitem')).toHaveCount(4)
    await expect(menu.getByRole('menuitem', { name: 'Verificar agora' })).toBeFocused()

    await page.keyboard.press('ArrowDown')
    await expect(menu.getByRole('menuitem', { name: 'Pausar monitoramento' })).toBeFocused()
    await page.keyboard.press('End')
    await expect(menu.getByRole('menuitem', { name: 'Excluir monitor' })).toBeFocused()

    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()
    await expect(trigger).toBeFocused()
  })

  test('menu suspenso marca itens indisponíveis', async ({ page }) => {
    await openGallery(page)

    await page.getByRole('button', { name: 'Mais opções da loja' }).click()

    await expect(
      page.getByRole('menuitem', { name: 'Transferir para outra conta' }),
    ).toHaveAttribute('aria-disabled', 'true')
  })

  test('tooltip aparece com o foco do teclado e some com Escape', async ({ page }) => {
    await openGallery(page)

    // O Radix só abre o tooltip com foco de teclado (:focus-visible), não com foco por script.
    const button = page.getByRole('button', { name: 'Pausar alertas', exact: true })
    await button.focus()
    await page.keyboard.press('Tab')
    await page.keyboard.press('Shift+Tab')
    await expect(button).toBeFocused()

    const tooltip = page.getByRole('tooltip')
    await expect(tooltip).toHaveText('Pausar alertas desta loja')
    await page.keyboard.press('Escape')
    await expect(tooltip).toBeHidden()
    await expect(button).toBeFocused()
  })
})

test.describe('galeria: navegação', () => {
  test('abas alternam com as setas e mostram o painel correspondente', async ({ page }) => {
    await openGallery(page)

    const tablist = page.getByRole('tablist', { name: 'Detalhes do monitor' })
    const first = tablist.getByRole('tab', { name: /Incidentes/ })
    await expect(first).toHaveAttribute('aria-selected', 'true')

    await first.focus()
    await page.keyboard.press('ArrowRight')

    const second = tablist.getByRole('tab', { name: 'Verificações' })
    await expect(second).toBeFocused()
    await expect(second).toHaveAttribute('aria-selected', 'true')
    await expect(page.getByRole('tabpanel', { name: 'Verificações' })).toContainText(
      '48 verificações',
    )
  })

  test('acordeão abre com o teclado e mantém um item aberto por vez', async ({ page }) => {
    await openGallery(page)

    const first = page.locator('summary', { hasText: 'Como o VendaGuard verifica a loja?' })
    const second = page.locator('summary', {
      hasText: 'O que significa uma verificação inconclusiva?',
    })
    await expect(first.locator('..')).toHaveAttribute('open', '')

    await second.focus()
    await page.keyboard.press('Enter')

    await expect(second.locator('..')).toHaveAttribute('open', '')
    await expect(first.locator('..')).not.toHaveAttribute('open')
  })

  test('paginação e trilha marcam a página atual', async ({ page }) => {
    await openGallery(page)

    const pagination = page.getByRole('navigation', { name: 'Paginação' })
    await expect(pagination.locator('[aria-current="page"]')).toContainText('6')
    await expect(pagination.getByRole('link', { name: 'Próxima página' })).toHaveAttribute(
      'href',
      /pagina=7/,
    )

    const breadcrumb = page.getByRole('navigation', { name: 'Trilha de navegação' }).first()
    await expect(breadcrumb.locator('[aria-current="page"]')).toHaveText('Compra com cartão')
  })

  test('o link de pular conteúdo é o primeiro foco e leva ao conteúdo', async ({ page }) => {
    await openGallery(page)

    await page.keyboard.press('Tab')
    const skip = page.getByRole('link', { name: 'Pular para o conteúdo' })
    await expect(skip).toBeFocused()
    await expect(skip).toBeInViewport()

    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/#conteudo$/)
  })
})

test.describe('galeria: componentes de monitoramento', () => {
  test('a jornada resume o resultado em texto, além da forma e da cor', async ({ page }) => {
    await openGallery(page)

    const interrupted = page.getByRole('region', { name: 'Compra com Pix' }).first()
    await expect(interrupted).toContainText('Jornada interrompida em Checkout.')
    await expect(interrupted.locator('li')).toHaveCount(5)
    await expect(interrupted.locator('li').nth(3)).toContainText('Falha')
    await expect(interrupted.locator('li').nth(4)).toContainText('Não verificado')

    const inconclusive = page.getByRole('region', { name: 'Compra com boleto' })
    await expect(inconclusive).toContainText('Verificação inconclusiva em Produto')

    const complete = page.getByRole('region', { name: 'Compra com cartão' })
    await expect(complete).toContainText('Jornada concluída, com degradação em Checkout.')
  })

  test('cada estado usa uma forma distinta', async ({ page }) => {
    await openGallery(page)

    const shapes = await page.locator('#monitoramento svg[data-status]').evaluateAll((glyphs) => {
      const byStatus = new Map<string, Set<string>>()
      for (const glyph of glyphs) {
        const status = glyph.getAttribute('data-status') ?? ''
        const shape = glyph.innerHTML
        byStatus.set(status, (byStatus.get(status) ?? new Set()).add(shape))
      }
      return [...byStatus].map(([status, set]) => [status, [...set]] as const)
    })

    const statuses = shapes.map(([status]) => status).sort()
    expect(statuses).toEqual(['degraded', 'failing', 'inconclusive', 'not-checked', 'operational'])
    // Uma forma por estado, e nenhuma forma repetida entre estados.
    const allShapes = shapes.flatMap(([, set]) => set)
    expect(shapes.every(([, set]) => set.length === 1)).toBe(true)
    expect(new Set(allShapes).size).toBe(allShapes.length)
  })

  test('a faixa de disponibilidade tem alternativa textual completa', async ({ page }) => {
    await openGallery(page)

    await expect(
      page.getByRole('img', {
        name: '48 verificações: 41 operacionais, 4 com degradação, 2 falhas e 1 inconclusiva.',
      }),
    ).toHaveCount(2)
    await expect(page.locator('#monitoramento')).toContainText(
      '95,74% das verificações conclusivas concluíram a jornada',
    )
  })

  test('incidentes informam severidade, etapa e consequência por texto', async ({ page }) => {
    await openGallery(page)

    const open = page
      .getByRole('article', { name: 'Cálculo de frete indisponível no checkout' })
      .first()
    await expect(open).toContainText('Severidade crítica')
    await expect(open).toContainText('Em aberto')
    await expect(open).toContainText('Etapa afetada')
    await expect(open).toContainText('Clientes não conseguem informar o CEP')

    const resolved = page
      .getByRole('article', { name: 'Página de produto lenta em conexões móveis' })
      .first()
    await expect(resolved).toContainText('Resolvido')
    await expect(resolved).toContainText('Severidade alta')
  })

  test('dados fictícios são identificados como demonstrativos', async ({ page }) => {
    await openGallery(page)

    await expect(
      page.locator('#monitoramento').getByText('Dados demonstrativos.', { exact: true }),
    ).toBeVisible()
    await expect(
      page.locator('#composicao').getByText('Dados demonstrativos.', { exact: true }),
    ).toBeVisible()
  })
})

test.describe('galeria com prefers-reduced-motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('animações contínuas param e transições ficam instantâneas', async ({ page }) => {
    await openGallery(page)

    const spinner = page.locator('#feedback [role="status"] svg').first()
    await expect(spinner).toHaveCSS('animation-name', 'none')

    const skeleton = page.locator('#feedback [aria-busy="true"] span').first()
    await expect(skeleton).toHaveCSS('animation-name', 'none')

    const button = page.getByRole('button', { name: 'Iniciar verificação' })
    const duration = await button.evaluate((element) =>
      Number.parseFloat(getComputedStyle(element).transitionDuration),
    )
    expect(duration).toBeLessThanOrEqual(0.001)
  })
})
