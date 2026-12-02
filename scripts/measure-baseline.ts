/**
 * Coleta a baseline quantitativa da versão atual e grava
 * `docs/quality/baselines/v<versão>.json` (+ screenshots).
 *
 * Uso: `pnpm baseline`. Executa lint, typecheck, testes, build, E2E, auditoria
 * de dependências e três medições Lighthouse contra o build de produção.
 *
 * Regra: métrica que não pôde ser coletada é registrada como `NOT MEASURED`
 * com o motivo — nunca como zero e nunca estimada.
 */
import { spawn, spawnSync, type ChildProcess } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'

import { chromium, devices } from '@playwright/test'
import { z } from 'zod'

const root = path.resolve(import.meta.dirname, '..')
const webDir = path.join(root, 'apps/web')
const port = 3200
const origin = `http://127.0.0.1:${String(port)}`
const lighthouseRuns = 3
const galleryPaths = [
  '/design-system',
  '/design-system/identidade',
  '/design-system/fundamentos',
  '/design-system/componentes',
  '/design-system/monitoramento',
  '/design-system/composicao',
  '/design-system/textos-longos',
]

interface NotMeasured {
  status: 'NOT MEASURED'
  reason: string
}
const notMeasured = (reason: string): NotMeasured => ({ status: 'NOT MEASURED', reason })

const log = (message: string): void => {
  process.stdout.write(`[baseline] ${message}\n`)
}

function readJson<TSchema extends z.ZodType>(file: string, schema: TSchema): z.output<TSchema> {
  return schema.parse(JSON.parse(readFileSync(file, 'utf8')))
}

const round = (value: number, digits = 0): number => {
  const factor = 10 ** digits
  return Math.round(value * factor) / factor
}

function median(values: readonly number[]): number {
  const sorted = [...values].sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  const upper = sorted[middle]
  const lower = sorted[middle - 1]
  if (upper === undefined) throw new Error('mediana de lista vazia')
  return sorted.length % 2 === 0 && lower !== undefined ? (lower + upper) / 2 : upper
}

// ─── Comandos cronometrados ────────────────────────────────────────────────

interface CommandResult {
  command: string
  exitCode: number | null
  durationMs: number
  stdout: string
}

function run(command: string): CommandResult {
  log(`executando: ${command}`)
  const startedAt = performance.now()
  const result = spawnSync(command, {
    cwd: root,
    shell: true,
    encoding: 'utf8',
    env: process.env,
    maxBuffer: 64 * 1024 * 1024,
  })
  const durationMs = round(performance.now() - startedAt)
  log(`  → código ${String(result.status)} em ${String(durationMs)} ms`)
  return { command, exitCode: result.status, durationMs, stdout: result.stdout }
}

// ─── Schemas dos relatórios das ferramentas ────────────────────────────────

const packageJsonSchema = z.object({
  version: z.string().optional(),
  packageManager: z.string().optional(),
  dependencies: z.record(z.string(), z.string()).optional(),
})

const vitestReportSchema = z.object({
  numTotalTests: z.number(),
  numPassedTests: z.number(),
  numFailedTests: z.number(),
  numPendingTests: z.number(),
  numTodoTests: z.number(),
})

const coverageMetricSchema = z.object({ total: z.number(), covered: z.number(), pct: z.number() })
const coverageSummarySchema = z.object({
  total: z.object({
    lines: coverageMetricSchema,
    statements: coverageMetricSchema,
    functions: coverageMetricSchema,
    branches: coverageMetricSchema,
  }),
})

const playwrightReportSchema = z.object({
  stats: z.object({
    expected: z.number(),
    unexpected: z.number(),
    flaky: z.number(),
    skipped: z.number(),
  }),
})

const auditReportSchema = z.object({
  metadata: z.object({
    vulnerabilities: z.object({
      info: z.number(),
      low: z.number(),
      moderate: z.number(),
      high: z.number(),
      critical: z.number(),
    }),
    dependencies: z.number().optional(),
  }),
})

const lighthouseReportSchema = z.object({
  lighthouseVersion: z.string(),
  environment: z.object({ hostUserAgent: z.string(), benchmarkIndex: z.number() }),
  configSettings: z.object({
    formFactor: z.string(),
    throttlingMethod: z.string(),
    throttling: z.record(z.string(), z.number()),
    screenEmulation: z.record(z.string(), z.unknown()),
  }),
  categories: z.record(z.string(), z.object({ score: z.number().nullable() })),
  audits: z.record(
    z.string(),
    z.looseObject({
      numericValue: z.number().optional(),
      // O formato de `items` varia por auditoria; é validado no ponto de uso.
      details: z.looseObject({ items: z.unknown().optional() }).optional(),
    }),
  ),
})
type LighthouseReport = z.output<typeof lighthouseReportSchema>

// ─── Servidor de produção ──────────────────────────────────────────────────

async function waitForServer(url: string, timeoutMs: number): Promise<void> {
  const deadline = Date.now() + timeoutMs
  for (;;) {
    try {
      const response = await fetch(url)
      if (response.ok) return
    } catch {
      // Servidor ainda não aceita conexões; tenta novamente até o prazo.
    }
    if (Date.now() > deadline) {
      throw new Error(`servidor não respondeu em ${url} dentro de ${String(timeoutMs)} ms`)
    }
    await new Promise((resolve) => setTimeout(resolve, 200))
  }
}

async function startProductionServer(): Promise<ChildProcess> {
  const nextBin = path.join(webDir, 'node_modules/next/dist/bin/next')
  const server = spawn(
    process.execPath,
    [nextBin, 'start', '--hostname', '127.0.0.1', '--port', String(port)],
    {
      cwd: webDir,
      stdio: 'ignore',
      env: {
        ...process.env,
        DATABASE_URL:
          process.env['DATABASE_URL'] ??
          'postgresql://vendaguard:vendaguard_dev_only@127.0.0.1:5432/vendaguard',
        // Liga a galeria interna para medi-la; não altera a página pública.
        DESIGN_GALLERY: 'enabled',
      },
    },
  )
  await waitForServer(`${origin}/api/health/live`, 30_000)
  return server
}

// ─── Lighthouse ────────────────────────────────────────────────────────────

function runLighthouse(index: number, outputDir: string, pagePath = '/'): LighthouseReport {
  const slug = pagePath === '/' ? 'home' : pagePath.slice(1).replaceAll('/', '-')
  const outputPath = path.join(outputDir, `lighthouse-${slug}-${String(index)}.json`)
  const cli = path.join(root, 'node_modules/lighthouse/cli/index.js')
  const result = spawnSync(
    process.execPath,
    [
      cli,
      `${origin}${pagePath}`,
      '--output=json',
      `--output-path=${outputPath}`,
      '--quiet',
      '--chrome-flags=--headless=new',
    ],
    { cwd: root, encoding: 'utf8' },
  )
  // No Windows o Lighthouse pode falhar ao limpar o perfil temporário do Chrome
  // depois de já ter gravado o relatório; o que importa é o relatório existir.
  if (!existsSync(outputPath)) {
    throw new Error(`Lighthouse não gerou relatório (execução ${String(index)}):\n${result.stderr}`)
  }
  return readJson(outputPath, lighthouseReportSchema)
}

const auditItemsSchema = z.array(z.record(z.string(), z.unknown()))

function auditItems(report: LighthouseReport, id: string): Record<string, unknown>[] {
  const items = report.audits[id]?.details?.items
  if (items === undefined) throw new Error(`auditoria Lighthouse sem itens: ${id}`)
  return auditItemsSchema.parse(items)
}

function numericAudit(report: LighthouseReport, id: string): number {
  const value = report.audits[id]?.numericValue
  if (value === undefined) throw new Error(`auditoria Lighthouse ausente: ${id}`)
  return value
}

function categoryScore(report: LighthouseReport, id: string): number {
  const score = report.categories[id]?.score
  if (score === undefined || score === null) throw new Error(`categoria Lighthouse ausente: ${id}`)
  return round(score * 100)
}

function summarizeRuns(reports: readonly LighthouseReport[]) {
  const series = (pick: (report: LighthouseReport) => number, digits = 0) => {
    const runs = reports.map((report) => round(pick(report), digits))
    return { runs, median: round(median(runs), digits) }
  }
  return {
    performance: series((r) => categoryScore(r, 'performance')),
    accessibility: series((r) => categoryScore(r, 'accessibility')),
    bestPractices: series((r) => categoryScore(r, 'best-practices')),
    seo: series((r) => categoryScore(r, 'seo')),
    firstContentfulPaintMs: series((r) => numericAudit(r, 'first-contentful-paint')),
    largestContentfulPaintMs: series((r) => numericAudit(r, 'largest-contentful-paint')),
    totalBlockingTimeMs: series((r) => numericAudit(r, 'total-blocking-time')),
    cumulativeLayoutShift: series((r) => numericAudit(r, 'cumulative-layout-shift'), 4),
    speedIndexMs: series((r) => numericAudit(r, 'speed-index')),
    consoleErrors: series((r) => auditItems(r, 'errors-in-console').length),
  }
}

// ─── JavaScript do carregamento inicial ────────────────────────────────────

function fetchCompressed(url: string): Promise<{ bytes: number; encoding: string }> {
  return new Promise((resolve, reject) => {
    // `agent: false`: conexão nova por requisição. O agente padrão do Node 24 reaproveita
    // sockets keep-alive que o servidor já fechou por inatividade (ECONNRESET).
    http
      .get(
        url,
        { agent: false, headers: { 'accept-encoding': 'gzip, deflate, br, zstd' } },
        (response) => {
          let bytes = 0
          response.on('data', (chunk: Buffer) => {
            bytes += chunk.length
          })
          response.on('end', () => {
            resolve({ bytes, encoding: response.headers['content-encoding'] ?? 'identity' })
          })
          response.on('error', reject)
        },
      )
      .on('error', reject)
  })
}

interface ScriptFile {
  path: string
  rawBytes: number
  compressedBodyBytes: number
  contentEncoding: string
  observedTransferBytes: number
}

async function measureInitialJavaScript(report: LighthouseReport) {
  const requestSchema = z.object({
    url: z.string(),
    resourceType: z.string().optional(),
    transferSize: z.number(),
    resourceSize: z.number(),
  })
  const scripts = auditItems(report, 'network-requests')
    .map((item) => requestSchema.parse(item))
    .filter((request) => request.resourceType === 'Script')

  const files: ScriptFile[] = []
  for (const script of scripts) {
    const compressed = await fetchCompressed(script.url)
    files.push({
      path: new URL(script.url).pathname,
      rawBytes: script.resourceSize,
      compressedBodyBytes: compressed.bytes,
      contentEncoding: compressed.encoding,
      observedTransferBytes: script.transferSize,
    })
  }

  const sum = (pick: (file: ScriptFile) => number) =>
    files.reduce((total, file) => total + pick(file), 0)

  return {
    note: 'rawBytes = tamanho descomprimido; compressedBodyBytes = corpo HTTP comprimido medido por requisição direta; observedTransferBytes = transferência registrada pelo Chrome (corpo + headers) na 1ª execução do Lighthouse.',
    requestCount: files.length,
    rawBytes: sum((file) => file.rawBytes),
    compressedBodyBytes: sum((file) => file.compressedBodyBytes),
    observedTransferBytes: sum((file) => file.observedTransferBytes),
    files,
  }
}

// ─── Client Components ─────────────────────────────────────────────────────

function listSourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) return listSourceFiles(fullPath)
    return /\.(ts|tsx)$/.test(entry.name) ? [fullPath] : []
  })
}

function countClientComponents() {
  const useClient = /^\s*(?:\/\/[^\n]*\n|\/\*[\s\S]*?\*\/|\s)*['"]use client['"]/
  const clientFiles = listSourceFiles(path.join(webDir, 'src')).filter((file) =>
    useClient.test(readFileSync(file, 'utf8')),
  )
  const routeFile = /[\\/](page|layout)\.tsx$/
  const relative = (file: string) => path.relative(root, file).replaceAll('\\', '/')
  return {
    ownClientComponents: clientFiles.length,
    pagesAndLayoutsWithUseClient: clientFiles.filter((file) => routeFile.test(file)).length,
    files: clientFiles.map(relative),
  }
}

// ─── Screenshots e console no navegador ────────────────────────────────────

async function captureScreenshots(outputDir: string) {
  const browser = await chromium.launch()
  const consoleIssues: string[] = []
  try {
    const targets = [
      { name: 'home-desktop', options: { viewport: { width: 1440, height: 900 } } },
      { name: 'home-mobile', options: { ...devices['Pixel 7'] } },
    ]
    for (const target of targets) {
      const context = await browser.newContext(target.options)
      const page = await context.newPage()
      page.on('console', (message) => {
        if (message.type() === 'error' || message.type() === 'warning') {
          consoleIssues.push(`${target.name}: console.${message.type()}: ${message.text()}`)
        }
      })
      page.on('pageerror', (error) =>
        consoleIssues.push(`${target.name}: pageerror: ${error.message}`),
      )
      page.on('requestfailed', (request) =>
        consoleIssues.push(`${target.name}: requestfailed: ${request.url()}`),
      )
      await page.goto(`${origin}/`, { waitUntil: 'networkidle' })
      await page.screenshot({ path: path.join(outputDir, `${target.name}.png`), fullPage: true })
      await context.close()
    }
    return { browserVersion: browser.version(), consoleIssues }
  } finally {
    await browser.close()
  }
}

// ─── Execução ──────────────────────────────────────────────────────────────

const rootPackage = readJson(path.join(root, 'package.json'), packageJsonSchema)
const webPackage = readJson(path.join(webDir, 'package.json'), packageJsonSchema)
const version = rootPackage.version ?? 'unknown'

const baselineDir = path.join(root, 'docs/quality/baselines')
const evidenceDir = path.join(baselineDir, `v${version}`)
const rawDir = path.join(root, 'test-results/baseline')
mkdirSync(evidenceDir, { recursive: true })
mkdirSync(rawDir, { recursive: true })

const unitReportPath = path.join(rawDir, 'unit-results.json')

const commands = {
  formatCheck: run('pnpm format:check'),
  lint: run('pnpm lint'),
  typecheck: run('pnpm typecheck'),
  unitTests: run(
    `pnpm exec vitest run --coverage --reporter=default --reporter=json --outputFile.json="${unitReportPath}"`,
  ),
  build: run('pnpm build'),
  e2eTests: run('pnpm test:e2e'),
  audit: run('pnpm audit --json'),
  infraCheck: run('node --env-file-if-exists=.env scripts/check-infra.ts'),
}

// `pnpm audit` sai com código ≠ 0 quando encontra vulnerabilidades e o
// `infra:check` quando um serviço está inacessível: ambos são resultados a
// registrar na baseline, não falhas de coleta.
const recordedOnly = new Set(['audit', 'infraCheck'])
const failed = Object.entries(commands).filter(
  ([name, result]) => !recordedOnly.has(name) && result.exitCode !== 0,
)
if (failed.length > 0) {
  const names = failed.map(([name]) => name).join(', ')
  throw new Error(`baseline abortada: comandos com falha (${names}). Corrija antes de medir.`)
}

const unit = readJson(unitReportPath, vitestReportSchema)
const coverage = readJson(path.join(root, 'coverage/coverage-summary.json'), coverageSummarySchema)
const e2e = readJson(path.join(root, 'test-results/e2e-results.json'), playwrightReportSchema)
const audit = auditReportSchema.safeParse(JSON.parse(commands.audit.stdout))

log('iniciando servidor de produção para medições no navegador')
const server = await startProductionServer()
let browserMetrics
try {
  const reports: LighthouseReport[] = []
  for (let index = 1; index <= lighthouseRuns; index++) {
    log(`Lighthouse ${String(index)}/${String(lighthouseRuns)}`)
    reports.push(runLighthouse(index, rawDir))
  }
  const [firstReport] = reports
  if (firstReport === undefined) throw new Error('nenhuma execução Lighthouse concluída')

  browserMetrics = {
    lighthouse: {
      version: firstReport.lighthouseVersion,
      runs: lighthouseRuns,
      mode: 'CLI, Chrome headless (--headless=new), perfil temporário limpo a cada execução',
      target: 'build de produção (next start) em 127.0.0.1',
      userAgent: firstReport.environment.hostUserAgent,
      benchmarkIndexPerRun: reports.map((report) => report.environment.benchmarkIndex),
      formFactor: firstReport.configSettings.formFactor,
      throttlingMethod: firstReport.configSettings.throttlingMethod,
      throttling: firstReport.configSettings.throttling,
      screenEmulation: firstReport.configSettings.screenEmulation,
      results: summarizeRuns(reports),
    },
    initialJavaScript: await measureInitialJavaScript(firstReport),
    screenshots: await captureScreenshots(evidenceDir),
  }

  // Galeria interna do design system: medida separadamente, rota a rota (uma por seção desde
  // o encerramento da v0.3.1). Não é página comercial; não entra no orçamento de 180 KB.
  const galleryRoutes: Record<string, unknown> = {}
  for (const route of galleryPaths) {
    const galleryReports: LighthouseReport[] = []
    for (let index = 1; index <= lighthouseRuns; index++) {
      log(`Lighthouse de ${route} ${String(index)}/${String(lighthouseRuns)}`)
      galleryReports.push(runLighthouse(index, rawDir, route))
    }
    const [firstGalleryReport] = galleryReports
    if (firstGalleryReport === undefined) throw new Error(`nenhuma execução Lighthouse de ${route}`)
    galleryRoutes[route] = {
      lighthouse: summarizeRuns(galleryReports),
      initialJavaScript: await measureInitialJavaScript(firstGalleryReport),
    }
  }
  browserMetrics = {
    ...browserMetrics,
    designSystemGallery: {
      note: 'Rotas internas /design-system/*, servidas só com DESIGN_GALLERY=enabled em loopback. Medidas para registro e para o gate da galeria (LCP ≤ 1.200 ms, TBT ≤ 100 ms); não são páginas públicas e não usam o orçamento de JavaScript da landing page.',
      routes: galleryRoutes,
    },
  }
} finally {
  server.kill()
}

const cpus = os.cpus()
const baseline = {
  version,
  measuredAt: new Date().toISOString(),
  environment: {
    os: `${os.version()} (${os.release()}, ${os.arch()})`,
    cpu: cpus[0]?.model.trim() ?? notMeasured('os.cpus() não retornou processadores'),
    logicalCores: cpus.length,
    totalMemoryGb: round(os.totalmem() / 1024 ** 3, 1),
    freeMemoryGbAtStart: round(os.freemem() / 1024 ** 3, 1),
    node: process.version,
    packageManager: rootPackage.packageManager ?? notMeasured('packageManager ausente'),
    next: webPackage.dependencies?.['next'] ?? notMeasured('next não declarado'),
    react: webPackage.dependencies?.['react'] ?? notMeasured('react não declarado'),
  },
  timings: {
    note: 'Uma execução por comando, caches quentes (node_modules instalado, execução anterior recente). Não comparar com medições a frio.',
    formatCheckMs: commands.formatCheck.durationMs,
    lintMs: commands.lint.durationMs,
    typecheckMs: commands.typecheck.durationMs,
    unitTestsWithCoverageMs: commands.unitTests.durationMs,
    buildMs: commands.build.durationMs,
    e2eTestsMs: commands.e2eTests.durationMs,
  },
  tests: {
    unitAndIntegration: {
      total: unit.numTotalTests,
      passed: unit.numPassedTests,
      failed: unit.numFailedTests,
      skipped: unit.numPendingTests + unit.numTodoTests,
    },
    e2e: {
      total: e2e.stats.expected + e2e.stats.unexpected + e2e.stats.flaky + e2e.stats.skipped,
      passed: e2e.stats.expected,
      failed: e2e.stats.unexpected,
      flaky: e2e.stats.flaky,
      skipped: e2e.stats.skipped,
    },
  },
  coverage: {
    note: 'Cobertura de testes unitários/integração sobre apps/*/src e packages/*/src, excluindo componentes apresentacionais (.tsx do App Router). Ainda não existe código de domínio.',
    linesPct: coverage.total.lines.pct,
    statementsPct: coverage.total.statements.pct,
    functionsPct: coverage.total.functions.pct,
    branchesPct: coverage.total.branches.pct,
  },
  clientComponents: countClientComponents(),
  dependencyAudit: audit.success
    ? { command: 'pnpm audit', ...audit.data.metadata }
    : notMeasured('saída de `pnpm audit --json` em formato inesperado'),
  infrastructure: {
    note: 'Conectividade real via DATABASE_URL e REDIS_URL do ambiente no momento da medição. `validated` só é verdadeiro quando os dois serviços respondem a escrita e leitura.',
    command: 'pnpm infra:check',
    validated: commands.infraCheck.exitCode === 0,
    exitCode: commands.infraCheck.exitCode,
    output: commands.infraCheck.stdout
      .split('\n')
      .map((line) => line.trimEnd())
      .filter((line) => line !== ''),
  },
  ...browserMetrics,
}

const outputFile = path.join(baselineDir, `v${version}.json`)
writeFileSync(outputFile, `${JSON.stringify(baseline, null, 2)}\n`)
log(`baseline gravada em ${path.relative(root, outputFile)}`)
