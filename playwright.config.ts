import { defineConfig, devices } from '@playwright/test'

// Os testes E2E rodam contra o BUILD DE PRODUÇÃO (`next start`), nunca contra
// o servidor de desenvolvimento. Execute `pnpm build` antes de `pnpm test:e2e`.
//
// O mesmo build sobe duas vezes:
// - `public` (3100): configuração de uma implantação pública. A galeria do design system
//   fica desligada e os testes comprovam que ela responde 404.
// - `gallery` (3101): mesma build com `DESIGN_GALLERY=enabled`, para testar os componentes.
const publicPort = 3100
const galleryPort = 3101
const publicURL = `http://127.0.0.1:${String(publicPort)}`
const galleryURL = `http://127.0.0.1:${String(galleryPort)}`

// Specs que exercitam apenas HTTP: não dependem de navegador nem de viewport.
const httpSpecs = /server\.spec\.ts$/
// Specs da galeria do design system (servidor `gallery`).
const gallerySpecs = /design-system\.spec\.ts$/
// Varredura de larguras: define as próprias viewports, roda em um único projeto.
const responsiveSpecs = /responsive\.spec\.ts$/

// Valor local descartável; a aplicação ainda não abre conexão com o banco.
const databaseUrl =
  process.env['DATABASE_URL'] ??
  'postgresql://vendaguard:vendaguard_dev_only@127.0.0.1:5432/vendaguard'

const startCommand = (port: number) =>
  `pnpm --filter @vendaguard/web exec next start --hostname 127.0.0.1 --port ${String(port)}`

export default defineConfig({
  testDir: 'tests/e2e',
  outputDir: 'test-results/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env['CI']),
  // Sem retries: um teste instável deve falhar e ser corrigido, não mascarado.
  retries: 0,
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
    ['json', { outputFile: 'test-results/e2e-results.json' }],
  ],
  use: {
    baseURL: publicURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'http', testMatch: httpSpecs },
    {
      name: 'desktop-chromium',
      testIgnore: [httpSpecs, gallerySpecs, responsiveSpecs],
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'mobile-chromium',
      testIgnore: [httpSpecs, gallerySpecs, responsiveSpecs],
      use: { ...devices['Pixel 7'] },
    },
    {
      name: 'gallery-desktop',
      testMatch: gallerySpecs,
      use: { ...devices['Desktop Chrome'], baseURL: galleryURL },
    },
    {
      name: 'gallery-mobile',
      testMatch: gallerySpecs,
      use: { ...devices['Pixel 7'], baseURL: galleryURL },
    },
    {
      name: 'responsive',
      testMatch: responsiveSpecs,
      use: { ...devices['Desktop Chrome'], baseURL: galleryURL },
    },
  ],
  webServer: [
    {
      command: startCommand(publicPort),
      url: `${publicURL}/api/health/live`,
      // Nunca reutiliza um servidor já aberto: garante que o alvo é o build atual.
      reuseExistingServer: false,
      timeout: 60_000,
      stdout: 'pipe',
      stderr: 'pipe',
      // Explícito: um `.env` local com a galeria ligada não pode afetar este servidor.
      env: { DATABASE_URL: databaseUrl, DESIGN_GALLERY: 'disabled' },
    },
    {
      command: startCommand(galleryPort),
      url: `${galleryURL}/api/health/live`,
      reuseExistingServer: false,
      timeout: 60_000,
      stdout: 'pipe',
      stderr: 'pipe',
      env: { DATABASE_URL: databaseUrl, DESIGN_GALLERY: 'enabled' },
    },
  ],
})
