import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Locator, type Page } from '@playwright/test'

import { trackPageIssues } from './support/page-issues.ts'

// Galeria do design system, servida pelo servidor `gallery` (DESIGN_GALLERY=enabled).
// Roda nos projetos gallery-desktop e gallery-mobile. Cada seção é uma rota própria.

const routes = {
  overview: '/design-system',
  identidade: '/design-system/identidade',
  fundamentos: '/design-system/fundamentos',
  componentes: '/design-system/componentes',
  monitoramento: '/design-system/monitoramento',
  composicao: '/design-system/composicao',
  textosLongos: '/design-system/textos-longos',
} as const
type Route = (typeof routes)[keyof typeof routes]
const allRoutes = Object.values(routes)

/**
 * Abre uma rota da galeria e espera a rede ficar ociosa: os scripts já carregaram e o React já
 * ligou os handlers. Sem isso, um teste de teclado pode agir sobre o HTML do servidor antes da
 * hidratação (mais lenta no WebKit) e medir uma corrida, não o componente.
 */
async function openGallery(page: Page, route: Route) {
  await page.goto(route, { waitUntil: 'networkidle' })
  await expect(page.getByRole('heading', { level: 1, name: /Design system/ })).toBeVisible()
}

/** Espera dois quadros de renderização: eventos de rolagem pendentes já foram entregues. */
function afterNextFrames(page: Page) {
  return page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            resolve()
          })
        })
      }),
  )
}

/** Indica se o elemento com foco está dentro do contêiner. */
function focusedIsInside(container: Locator) {
  return container.evaluate((element) => element.contains(document.activeElement))
}

for (const route of allRoutes) {
  test.describe(`galeria ${route}: carregamento e acessibilidade`, () => {
    test(
      'carrega sem erros de console, exceções ou falhas de rede',
      { tag: '@engines' },
      async ({ page }) => {
        const issues = trackPageIssues(page)

        const response = await page.goto(route, { waitUntil: 'networkidle' })

        expect(response?.status()).toBe(200)
        expect(issues).toEqual([])
      },
    )

    test('não é indexável', async ({ page }) => {
      await openGallery(page, route)

      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
    })

    test('não possui violações detectáveis pelo axe', { tag: '@engines' }, async ({ page }) => {
      await openGallery(page, route)

      const results = await new AxeBuilder({ page }).analyze()

      expect(
        results.violations.map((violation) => `${violation.id} (${String(violation.impact)})`),
      ).toEqual([])
    })

    test('todo elemento interativo tem nome acessível', { tag: '@engines' }, async ({ page }) => {
      await openGallery(page, route)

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
      await openGallery(page, route)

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
}

test.describe('galeria: navegação entre seções', () => {
  test('a navegação marca a seção atual em cada rota', async ({ page }) => {
    for (const route of allRoutes) {
      await page.goto(route)
      const nav = page.getByRole('navigation', { name: 'Seções da galeria' })
      const current = nav.locator('[aria-current="page"]')
      // Exatamente um item atual, e ele aponta para a própria rota.
      await expect(current).toHaveCount(1)
      await expect(current).toHaveAttribute('href', route)
      await expect(nav.getByRole('link')).toHaveCount(allRoutes.length)
    }
  })

  test('cada seção abre pela navegação, com o próprio título', async ({ page }) => {
    await openGallery(page, routes.overview)
    const nav = page.getByRole('navigation', { name: 'Seções da galeria' })

    await nav.getByRole('link', { name: 'Composição' }).click()
    await expect(page).toHaveURL(new RegExp(`${routes.composicao}$`))
    await expect(
      page.getByRole('heading', { level: 2, name: 'Composição de referência' }),
    ).toBeVisible()
    await expect(nav.getByRole('link', { name: 'Composição' })).toHaveAttribute(
      'aria-current',
      'page',
    )

    await nav.getByRole('link', { name: 'Identidade' }).click()
    await expect(page).toHaveURL(new RegExp(`${routes.identidade}$`))
    await expect(page.getByRole('heading', { level: 2, name: 'Identidade' })).toBeVisible()
  })

  test('a visão geral lista todas as seções', async ({ page }) => {
    await openGallery(page, routes.overview)
    const list = page.getByRole('region', { name: 'Seções' }).getByRole('listitem')

    await expect(list).toHaveCount(allRoutes.length - 1)
    for (const route of allRoutes.filter((item) => item !== routes.overview)) {
      await expect(page.locator(`main section a[href="${route}"]`)).toHaveCount(1)
    }
  })

  test('uma seção inexistente responde 404', async ({ page }) => {
    const response = await page.goto('/design-system/secao-inexistente')

    expect(response?.status()).toBe(404)
    await expect(
      page.getByRole('heading', { level: 1, name: 'Página não encontrada' }),
    ).toBeVisible()
  })
})

test.describe('galeria: botões', () => {
  test('botão em carregamento fica desabilitado, ocupado e informa o progresso', async ({
    page,
  }) => {
    await openGallery(page, routes.componentes)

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
    await openGallery(page, routes.componentes)

    for (const name of ['Iniciar verificação', 'Exportar relatório', 'Pausar alertas']) {
      const box = await page.getByRole('button', { name, exact: true }).first().boundingBox()
      expect(box?.height, name).toBeGreaterThanOrEqual(44)
    }
  })
})

test.describe('galeria: formulários', () => {
  test('campos são ligados ao rótulo, à dica e ao erro', async ({ page }) => {
    await openGallery(page, routes.componentes)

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

  test('select nativo aceita escolha pelo teclado', { tag: '@engines' }, async ({ page }) => {
    await openGallery(page, routes.componentes)

    const select = page.getByLabel('Frequência de verificação')
    await expect(select).toHaveValue('15')
    await select.focus()
    await page.keyboard.press('ArrowDown')

    await expect(select).toHaveValue('60')
  })

  test('radio, checkbox e switch respondem ao teclado', { tag: '@engines' }, async ({ page }) => {
    await openGallery(page, routes.componentes)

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
  test(
    'diálogo prende o foco, fecha com Escape e devolve o foco',
    { tag: '@engines' },
    async ({ page }) => {
      await openGallery(page, routes.componentes)

      const trigger = page
        .getByRole('button', { name: 'Pausar monitoramento', exact: true })
        .first()
      await trigger.click()

      const dialog = page.getByRole('dialog', { name: 'Pausar o monitoramento?' })
      await expect(dialog).toBeVisible()
      await expect(dialog).toHaveAccessibleDescription(/Nenhuma verificação será feita/)
      // A ação mais segura recebe o foco inicial.
      await expect(dialog.getByRole('button', { name: 'Continuar monitorando' })).toBeFocused()

      // Percorre todos os elementos focáveis duas vezes, nos dois sentidos: o foco nunca sai.
      for (const key of [
        'Tab',
        'Tab',
        'Tab',
        'Tab',
        'Tab',
        'Shift+Tab',
        'Shift+Tab',
        'Shift+Tab',
      ]) {
        await page.keyboard.press(key)
        expect(await focusedIsInside(dialog), `foco fora do diálogo após ${key}`).toBe(true)
      }

      await page.keyboard.press('Escape')
      await expect(dialog).toBeHidden()
      await expect(trigger).toBeFocused()
    },
  )

  test('ações do rodapé fecham o diálogo e devolvem o foco', async ({ page }) => {
    await openGallery(page, routes.componentes)

    const trigger = page.getByRole('button', { name: 'Editar destinatários' })
    await trigger.click()
    const dialog = page.getByRole('dialog', { name: 'Destinatários dos alertas' })
    await dialog.getByLabel('E-mail').fill('equipe@loja.example')
    await dialog.getByRole('button', { name: 'Salvar destinatários' }).click()

    await expect(dialog).toBeHidden()
    await expect(trigger).toBeFocused()
  })

  test(
    'a página ao fundo fica inerte enquanto o diálogo está aberto',
    { tag: '@engines' },
    async ({ page }) => {
      await openGallery(page, routes.componentes)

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
    },
  )

  test(
    'menu suspenso navega com setas, fecha com Escape e devolve o foco',
    { tag: '@engines' },
    async ({ page }) => {
      await openGallery(page, routes.componentes)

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
    },
  )

  test('menu suspenso marca itens indisponíveis', async ({ page }) => {
    await openGallery(page, routes.componentes)

    await page.getByRole('button', { name: 'Mais opções da loja' }).click()

    await expect(
      page.getByRole('menuitem', { name: 'Transferir para outra conta' }),
    ).toHaveAttribute('aria-disabled', 'true')
  })

  test(
    'tooltip aparece com o foco do teclado e some com Escape',
    { tag: '@engines' },
    async ({ page }) => {
      await openGallery(page, routes.componentes)

      // O Radix só abre o tooltip com foco de teclado (:focus-visible), não com foco por script.
      const button = page.getByRole('button', { name: 'Pausar alertas', exact: true })
      // O Radix fecha o tooltip quando a página rola. Focar um botão fora da tela rola a página
      // e o evento de rolagem chega depois; traz o botão à vista e espera esse evento passar.
      await button.scrollIntoViewIfNeeded()
      await afterNextFrames(page)
      await button.focus()
      await page.keyboard.press('Tab')
      await page.keyboard.press('Shift+Tab')
      await expect(button).toBeFocused()

      const tooltip = page.getByRole('tooltip')
      await expect(tooltip).toHaveText('Pausar alertas desta loja')
      await page.keyboard.press('Escape')
      await expect(tooltip).toBeHidden()
      await expect(button).toBeFocused()
    },
  )
})

test.describe('galeria: navegação', () => {
  test(
    'abas alternam com as setas e mostram o painel correspondente',
    { tag: '@engines' },
    async ({ page }) => {
      await openGallery(page, routes.componentes)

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
    },
  )

  test(
    'acordeão abre com o teclado e mantém um item aberto por vez',
    { tag: '@engines' },
    async ({ page }) => {
      await openGallery(page, routes.componentes)

      const first = page.locator('summary', { hasText: 'Como o VendaGuard verifica a loja?' })
      const second = page.locator('summary', {
        hasText: 'O que significa uma verificação inconclusiva?',
      })
      await expect(first.locator('..')).toHaveAttribute('open', '')

      await second.focus()
      await page.keyboard.press('Enter')

      await expect(second.locator('..')).toHaveAttribute('open', '')
      await expect(first.locator('..')).not.toHaveAttribute('open')
    },
  )

  test('paginação e trilha marcam a página atual', async ({ page }) => {
    await openGallery(page, routes.componentes)

    const pagination = page.getByRole('navigation', { name: 'Paginação' })
    await expect(pagination.locator('[aria-current="page"]')).toContainText('6')
    await expect(pagination.getByRole('link', { name: 'Próxima página' })).toHaveAttribute(
      'href',
      /pagina=7/,
    )

    const breadcrumb = page.getByRole('navigation', { name: 'Trilha de navegação' }).first()
    await expect(breadcrumb.locator('[aria-current="page"]')).toHaveText('Compra com cartão')
  })

  test(
    'o link de pular conteúdo é o primeiro foco e leva ao conteúdo',
    { tag: '@engines' },
    async ({ page, browserName }) => {
      await openGallery(page, routes.componentes)

      const skip = page.getByRole('link', { name: 'Pular para o conteúdo' })
      if (browserName === 'webkit') {
        // O WebKit não inclui links na ordem de Tab por padrão (no Safari, depende de uma
        // preferência do sistema). Aqui se verifica o comportamento do link ao receber foco;
        // a ordem de Tab é verificada no Chromium e no Firefox.
        await skip.focus()
      } else {
        await page.keyboard.press('Tab')
      }
      await expect(skip).toBeFocused()
      await expect(skip).toBeInViewport()

      await page.keyboard.press('Enter')
      await expect(page).toHaveURL(/#conteudo$/)
    },
  )
})

test.describe('galeria: componentes de monitoramento', () => {
  test('a jornada resume o resultado em texto, além da forma e da cor', async ({ page }) => {
    await openGallery(page, routes.monitoramento)

    const interrupted = page.getByRole('region', { name: 'Compra com Pix' }).first()
    await expect(interrupted).toContainText('Jornada interrompida em Checkout.')
    await expect(interrupted.locator('li')).toHaveCount(5)
    await expect(interrupted.locator('li').nth(3)).toContainText('Falha')
    // Depois da falha, a etapa não foi alcançada: não é o mesmo que 'não verificada'.
    await expect(interrupted.locator('li').nth(4)).toContainText('Não alcançada')

    const inconclusive = page.getByRole('region', { name: 'Compra com boleto' })
    await expect(inconclusive).toContainText('Verificação inconclusiva em Produto')

    const complete = page.getByRole('region', { name: 'Compra com cartão' })
    await expect(complete).toContainText('Jornada concluída, com degradação em Checkout.')
  })

  test('cada estado usa uma forma distinta', async ({ page }) => {
    await openGallery(page, routes.monitoramento)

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
    await openGallery(page, routes.monitoramento)

    await expect(
      page.getByRole('img', {
        name: '48 verificações: 41 operacionais, 4 com degradação, 2 falhas e 1 inconclusiva.',
      }),
    ).toHaveCount(1)
    await expect(page.locator('#monitoramento')).toContainText(
      '95,74% das verificações conclusivas concluíram a jornada',
    )

    // A composição conta a mesma história do incidente aberto: 4 falhas seguidas no fim.
    await openGallery(page, routes.composicao)
    await expect(
      page.locator('#composicao').getByRole('img', {
        name: '48 verificações: 40 operacionais, 3 com degradação, 4 falhas e 1 inconclusiva.',
      }),
    ).toBeVisible()
    await expect(page.locator('#composicao')).toContainText(
      '91,49% das verificações conclusivas concluíram a jornada',
    )
  })

  test('incidentes informam severidade, etapa e consequência por texto', async ({ page }) => {
    await openGallery(page, routes.monitoramento)

    const open = page
      .getByRole('article', { name: 'Cálculo de frete indisponível no checkout' })
      .first()
    await expect(open).toContainText('Severidade crítica')
    await expect(open).toContainText('Em aberto')
    await expect(open).toContainText('Etapa afetada')
    // Consequência potencial, sem afirmar que clientes reais perderam vendas.
    await expect(open).toContainText('Se o erro também ocorre para clientes')
    await expect(open).toContainText('Evidência')

    const resolved = page
      .getByRole('article', { name: 'Página de produto lenta em conexões móveis' })
      .first()
    await expect(resolved).toContainText('Resolvido')
    await expect(resolved).toContainText('Severidade alta')
  })

  test('dados fictícios são identificados como demonstrativos', async ({ page }) => {
    await openGallery(page, routes.monitoramento)

    await expect(
      page.locator('#monitoramento').getByText('Dados demonstrativos.', { exact: true }),
    ).toBeVisible()

    await openGallery(page, routes.composicao)
    await expect(
      page.locator('#composicao').getByText('Dados demonstrativos.', { exact: true }),
    ).toBeVisible()
  })
})

test.describe('galeria com prefers-reduced-motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('animações contínuas param e transições ficam instantâneas', async ({ page }) => {
    await openGallery(page, routes.componentes)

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

/** Torna as transições longas o bastante para observar o estado intermediário de saída. */
async function slowDownMotion(page: Page) {
  await page.addStyleTag({
    content: ':root { --duration-instant: 700ms; --duration-fast: 700ms; --duration-base: 700ms; }',
  })
}

test.describe('galeria: abas sincronizadas com a URL', () => {
  const tablist = (page: Page) => page.getByRole('tablist', { name: 'Incidentes do monitor' })

  test('acesso direto abre a aba pedida e a atualização da página a mantém', async ({ page }) => {
    await page.goto(`${routes.composicao}?incidentes=resolvidos`)

    const resolved = tablist(page).getByRole('tab', { name: /Resolvidos/ })
    await expect(resolved).toHaveAttribute('aria-selected', 'true')
    await expect(page.getByRole('tabpanel', { name: /Resolvidos/ })).toContainText(
      'Página de produto lenta em conexões móveis',
    )

    await page.reload()
    await expect(resolved).toHaveAttribute('aria-selected', 'true')
  })

  test(
    'Voltar e Avançar restauram a aba; outros parâmetros e o fragmento são preservados',
    { tag: '@engines' },
    async ({ page }) => {
      await page.goto(`${routes.composicao}?pagina=6#composicao`)
      const open = tablist(page).getByRole('tab', { name: /Em aberto/ })
      const resolved = tablist(page).getByRole('tab', { name: /Resolvidos/ })
      await expect(open).toHaveAttribute('aria-selected', 'true')

      await resolved.click()
      await expect(resolved).toHaveAttribute('aria-selected', 'true')
      await expect(page).toHaveURL(/\?pagina=6&incidentes=resolvidos#composicao$/)

      await page.goBack()
      await expect(page).toHaveURL(/\?pagina=6#composicao$/)
      await expect(open).toHaveAttribute('aria-selected', 'true')

      await page.goForward()
      await expect(page).toHaveURL(/incidentes=resolvidos/)
      await expect(resolved).toHaveAttribute('aria-selected', 'true')
    },
  )

  test('valor desconhecido na URL cai na aba padrão, sem erro', async ({ page }) => {
    const issues = trackPageIssues(page)
    await page.goto(`${routes.composicao}?incidentes=qualquer-coisa`)

    await expect(tablist(page).getByRole('tab', { name: /Em aberto/ })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(issues).toEqual([])
  })

  test('as setas trocam de aba e atualizam a URL', { tag: '@engines' }, async ({ page }) => {
    await openGallery(page, routes.composicao)

    await tablist(page)
      .getByRole('tab', { name: /Em aberto/ })
      .focus()
    await page.keyboard.press('ArrowRight')

    const resolved = tablist(page).getByRole('tab', { name: /Resolvidos/ })
    await expect(resolved).toBeFocused()
    await expect(resolved).toHaveAttribute('aria-selected', 'true')
    await expect(page).toHaveURL(/incidentes=resolvidos/)
  })

  test('abas locais não alteram a URL', async ({ page }) => {
    await openGallery(page, routes.componentes)

    await page
      .getByRole('tablist', { name: 'Detalhes do monitor' })
      .getByRole('tab', { name: 'Verificações' })
      .click()

    await expect(page).toHaveURL(new RegExp(`${routes.componentes}$`))
  })
})

test.describe('galeria: abas fora da área visível', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test(
    'indica abas escondidas, mantém a ativa visível e não transborda a página',
    { tag: '@engines' },
    async ({ page }) => {
      await openGallery(page, routes.componentes)
      const list = page.getByRole('tablist', { name: 'Detalhes do monitor' })
      const frame = list.locator('..')
      await list.scrollIntoViewIfNeeded()

      // Há aba cortada à direita, nenhuma à esquerda.
      await expect(frame).toHaveAttribute('data-overflow-end', '')
      await expect(frame).not.toHaveAttribute('data-overflow-start', '')

      // Pelo teclado até a última aba: ela fica inteira dentro da lista.
      await list.getByRole('tab', { name: /Incidentes/ }).focus()
      await page.keyboard.press('End')
      const last = list.getByRole('tab', { name: 'Configuração' })
      await expect(last).toBeFocused()
      await expect(frame).toHaveAttribute('data-overflow-start', '')
      await expect(frame).not.toHaveAttribute('data-overflow-end', '')
      const lastRight = await last.evaluate((tab) => tab.getBoundingClientRect().right)
      const listRight = await list.evaluate((element) => element.getBoundingClientRect().right)
      expect(lastRight).toBeLessThanOrEqual(listRight + 1)

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      )
      expect(overflow).toBe(0)
    },
  )
})

/** O <dialog> fechado sai da árvore de acessibilidade: localiza pelo título, não pelo papel. */
const dialogTitled = (page: Page, title: string) =>
  page.locator('dialog').filter({ has: page.locator('h2', { hasText: title }) })

test.describe('galeria: saída das sobreposições', () => {
  test(
    'o diálogo anima a saída, continua modal e não aceita cliques enquanto fecha',
    { tag: '@engines' },
    async ({ page }) => {
      await openGallery(page, routes.componentes)
      await slowDownMotion(page)

      const trigger = page
        .getByRole('button', { name: 'Pausar monitoramento', exact: true })
        .first()
      await trigger.click()
      const dialog = dialogTitled(page, 'Pausar o monitoramento?')
      await expect(dialog).toBeVisible()

      await page.keyboard.press('Escape')
      // Durante a saída: ainda aberto e modal, marcado como fechando e sem receber cliques.
      await expect(dialog).toHaveAttribute('data-closing', '')
      await expect(dialog).toHaveJSProperty('open', true)
      await expect(dialog).toHaveCSS('pointer-events', 'none')
      // Um segundo Escape durante a saída não causa erro nem fecha duas vezes.
      await page.keyboard.press('Escape')

      await expect(dialog).toBeHidden()
      await expect(dialog).not.toHaveAttribute('data-closing', '')
      await expect(trigger).toBeFocused()
    },
  )

  test('a ação do rodapé define o resultado e o clique no fundo fecha o diálogo', async ({
    page,
  }) => {
    await openGallery(page, routes.componentes)

    const trigger = page.getByRole('button', { name: 'Pausar monitoramento', exact: true }).first()
    await trigger.click()
    const dialog = dialogTitled(page, 'Pausar o monitoramento?')
    await dialog.getByRole('button', { name: 'Pausar monitoramento' }).click()
    await expect(dialog).toBeHidden()
    await expect(dialog).toHaveJSProperty('returnValue', 'pausar')

    await trigger.click()
    await expect(dialog).toBeVisible()
    // Canto superior esquerdo da janela: fora da caixa do diálogo, sobre o fundo.
    await page.mouse.click(5, 5)
    await expect(dialog).toBeHidden()
    await expect(trigger).toBeFocused()
  })

  test(
    'o menu anima a saída sem itens interativos e devolve o foco',
    { tag: '@engines' },
    async ({ page }) => {
      await openGallery(page, routes.componentes)
      await slowDownMotion(page)

      const trigger = page.getByRole('button', { name: 'Ações do monitor', exact: true })
      await trigger.click()
      const menu = page.locator('[role="menu"]')
      await expect(menu).toHaveAttribute('data-state', 'open')

      await page.keyboard.press('Escape')
      await expect(menu).toHaveAttribute('data-state', 'closed')
      await expect(menu).toHaveCSS('pointer-events', 'none')
      await expect(menu).toHaveCount(0)
      await expect(trigger).toBeFocused()
    },
  )

  test(
    'reabrir o menu durante a saída o deixa aberto e interativo',
    { tag: '@engines' },
    async ({ page }) => {
      await openGallery(page, routes.componentes)
      await slowDownMotion(page)

      const trigger = page.getByRole('button', { name: 'Ações do monitor', exact: true })
      await trigger.click()
      await page.keyboard.press('Escape')
      await expect(trigger).toBeFocused()
      // Ainda saindo: reabre pelo teclado antes de a animação terminar.
      await page.keyboard.press('Enter')

      const menu = page.getByRole('menu')
      await expect(menu).toHaveAttribute('data-state', 'open')
      await expect(menu).toHaveCSS('pointer-events', 'auto')
      await expect(menu.getByRole('menuitem', { name: 'Verificar agora' })).toBeFocused()
    },
  )

  test('reabrir o tooltip rapidamente pelo teclado o mantém visível', async ({ page }) => {
    await openGallery(page, routes.componentes)
    const button = page.getByRole('button', { name: 'Pausar alertas', exact: true })
    await button.scrollIntoViewIfNeeded()
    await afterNextFrames(page)

    for (let round = 0; round < 3; round += 1) {
      await button.focus()
      await page.keyboard.press('Tab')
      await page.keyboard.press('Shift+Tab')
    }

    await expect(page.getByRole('tooltip')).toHaveText('Pausar alertas desta loja')
  })
})
