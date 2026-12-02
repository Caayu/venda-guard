/**
 * Captura as evidências visuais da galeria e da página pública em condições fixas, para
 * comparar versões lado a lado.
 *
 * Uso:
 *   node scripts/capture-evidence.ts capture <origem> <pasta>
 *     Ex.: node scripts/capture-evidence.ts capture http://127.0.0.1:3300 docs/quality/evidence/v0.3.1/depois
 *     A origem precisa servir o build de produção com DESIGN_GALLERY=enabled em loopback.
 *   node scripts/capture-evidence.ts compare <antes> <depois> <saída> <rótulo-antes> <rótulo-depois>
 *     Gera uma imagem lado a lado para cada arquivo presente nas duas pastas.
 *
 * Condições fixas: Chromium do Playwright, escala 1, `prefers-reduced-motion: reduce` (nenhuma
 * captura no meio de uma transição), mesmas larguras, mesmos dados demonstrativos e mesmos
 * estados abertos. JPEG com qualidade 82 para manter o repositório leve.
 */
import { mkdirSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'

import { chromium, type Browser, type Page } from '@playwright/test'

const quality = 82
const gallery = '/design-system'
// Cada seção da galeria vive numa rota própria desde o encerramento da v0.3.1.
const section = (slug: string) => `${gallery}/${slug}`

interface Shot {
  name: string
  width: number
  path: string
  /** Seletor do elemento capturado; sem seletor, captura a página inteira. */
  selector?: string
  /** Prepara o estado (abrir diálogo, menu…) e devolve a região a capturar, se houver. */
  prepare?: (page: Page) => Promise<void>
  /** Captura só a área visível (sobreposições). */
  viewportOnly?: boolean
}

const allWidths = [320, 390, 768, 1024, 1440, 1920, 2560] as const

const shots: Shot[] = [
  ...allWidths.map((width) => ({
    name: `composicao-${String(width)}`,
    width,
    path: section('composicao'),
    selector: '#composicao',
  })),
  ...([390, 768, 1440, 1920] as const).map((width) => ({
    name: `monitoramento-${String(width)}`,
    width,
    path: section('monitoramento'),
    selector: '#monitoramento',
  })),
  { name: 'identidade-1440', width: 1440, path: section('identidade'), selector: '#identidade' },
  {
    name: 'fundamentos-1440',
    width: 1440,
    path: section('fundamentos'),
    selector: '#fundamentos',
  },
  {
    name: 'componentes-1440',
    width: 1440,
    path: section('componentes'),
    selector: '#componentes',
  },
  { name: 'componentes-390', width: 390, path: section('componentes'), selector: '#componentes' },
  { name: 'galeria-topo-1440', width: 1440, path: gallery, viewportOnly: true },
  {
    name: 'dialogo-1440',
    width: 1440,
    path: section('componentes'),
    viewportOnly: true,
    prepare: async (page) => {
      await page.getByRole('button', { name: 'Pausar monitoramento', exact: true }).first().click()
      await page.getByRole('dialog').waitFor()
    },
  },
  {
    name: 'dialogo-390',
    width: 390,
    path: section('componentes'),
    viewportOnly: true,
    prepare: async (page) => {
      await page.getByRole('button', { name: 'Editar destinatários' }).click()
      await page.getByRole('dialog').waitFor()
    },
  },
  {
    name: 'menu-1440',
    width: 1440,
    path: section('componentes'),
    viewportOnly: true,
    prepare: async (page) => {
      const trigger = page.getByRole('button', { name: 'Ações do monitor', exact: true })
      await trigger.scrollIntoViewIfNeeded()
      await page.evaluate(() => {
        window.scrollBy(0, -200)
      })
      await trigger.click()
      await page.getByRole('menu').waitFor()
    },
  },
  {
    name: 'abas-390',
    width: 390,
    path: section('componentes'),
    selector: '#navegacao',
  },
  { name: 'home-1440', width: 1440, path: '/' },
  { name: 'home-390', width: 390, path: '/' },
]

async function capture(origin: string, outDir: string): Promise<void> {
  mkdirSync(outDir, { recursive: true })
  const browser: Browser = await chromium.launch()
  try {
    for (const shot of shots) {
      const context = await browser.newContext({
        viewport: { width: shot.width, height: shot.width < 768 ? 844 : 900 },
        deviceScaleFactor: 1,
        reducedMotion: 'reduce',
        locale: 'pt-BR',
        timezoneId: 'America/Sao_Paulo',
      })
      const page = await context.newPage()
      await page.goto(`${origin}${shot.path}`, { waitUntil: 'networkidle' })
      await page.evaluate(() => document.fonts.ready)
      if (shot.prepare !== undefined) await shot.prepare(page)
      const file = path.join(outDir, `${shot.name}.jpg`)
      if (shot.selector !== undefined) {
        await page.locator(shot.selector).screenshot({ path: file, type: 'jpeg', quality })
      } else {
        await page.screenshot({
          path: file,
          type: 'jpeg',
          quality,
          fullPage: shot.viewportOnly !== true,
        })
      }
      process.stdout.write(`[evidence] ${file}\n`)
      await context.close()
    }
  } finally {
    await browser.close()
  }
}

function dataUri(file: string): string {
  return `data:image/jpeg;base64,${readFileSync(file).toString('base64')}`
}

async function compare(
  beforeDir: string,
  afterDir: string,
  outDir: string,
  beforeLabel: string,
  afterLabel: string,
): Promise<void> {
  mkdirSync(outDir, { recursive: true })
  const after = new Set(readdirSync(afterDir))
  const names = readdirSync(beforeDir).filter((name) => name.endsWith('.jpg') && after.has(name))
  const browser = await chromium.launch()
  try {
    const page = await browser.newPage({ deviceScaleFactor: 1 })
    for (const name of names) {
      const html = `<!doctype html><html><head><style>
        body{margin:0;padding:24px;background:#e3e8e2;font:600 18px system-ui,sans-serif;color:#202725}
        .row{display:flex;gap:24px;align-items:flex-start}
        figure{margin:0;flex:1;min-width:0}
        figcaption{margin-bottom:10px}
        img{display:block;max-width:100%;height:auto;border:1px solid #7f8a85;background:#fff}
      </style></head><body><div class="row">
        <figure><figcaption>${beforeLabel} — ${name}</figcaption><img src="${dataUri(path.join(beforeDir, name))}"></figure>
        <figure><figcaption>${afterLabel} — ${name}</figcaption><img src="${dataUri(path.join(afterDir, name))}"></figure>
      </div></body></html>`
      const width = Math.min(
        2 * 1280 + 72,
        Math.max(1100, 2 * readJpegWidth(path.join(afterDir, name)) + 72),
      )
      await page.setViewportSize({ width, height: 900 })
      await page.setContent(html, { waitUntil: 'load' })
      const file = path.join(outDir, name.replace(/\.jpg$/, '-comparacao.jpg'))
      await page.screenshot({ path: file, type: 'jpeg', quality: 78, fullPage: true })
      process.stdout.write(`[evidence] ${file}\n`)
    }
  } finally {
    await browser.close()
  }
}

/** Largura de um JPEG baseline/progressivo, lida do marcador SOF. */
function readJpegWidth(file: string): number {
  const bytes = readFileSync(file)
  let offset = 2
  while (offset < bytes.length) {
    const marker = bytes[offset + 1]
    const length = bytes.readUInt16BE(offset + 2)
    if (marker !== undefined && marker >= 0xc0 && marker <= 0xc2) {
      return bytes.readUInt16BE(offset + 7)
    }
    offset += 2 + length
  }
  throw new Error(`largura não encontrada em ${file}`)
}

const [mode, ...args] = process.argv.slice(2)
if (mode === 'capture' && args.length === 2) {
  const [origin, outDir] = args as [string, string]
  await capture(origin, outDir)
} else if (mode === 'compare' && args.length === 5) {
  const [beforeDir, afterDir, outDir, beforeLabel, afterLabel] = args as [
    string,
    string,
    string,
    string,
    string,
  ]
  await compare(beforeDir, afterDir, outDir, beforeLabel, afterLabel)
} else {
  process.stderr.write(
    'uso: capture <origem> <pasta> | compare <antes> <depois> <saída> <rótulo-antes> <rótulo-depois>\n',
  )
  process.exitCode = 1
}
