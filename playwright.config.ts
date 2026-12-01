import { defineConfig, devices } from '@playwright/test'

// Os testes E2E rodam contra o BUILD DE PRODUÇÃO (`next start`), nunca contra
// o servidor de desenvolvimento. Execute `pnpm build` antes de `pnpm test:e2e`.
const port = 3100
const baseURL = `http://127.0.0.1:${String(port)}`

// Specs que exercitam apenas HTTP: não dependem de navegador nem de viewport.
const httpSpecs = /server\.spec\.ts$/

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
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'http', testMatch: httpSpecs },
    { name: 'desktop-chromium', testIgnore: httpSpecs, use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile-chromium', testIgnore: httpSpecs, use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: `pnpm --filter @vendaguard/web exec next start --hostname 127.0.0.1 --port ${String(port)}`,
    url: `${baseURL}/api/health/live`,
    // Nunca reutiliza um servidor já aberto: garante que o alvo é o build atual.
    reuseExistingServer: false,
    timeout: 60_000,
    stdout: 'pipe',
    stderr: 'pipe',
    env: {
      // Valor local descartável; a fundação ainda não abre conexão com o banco.
      DATABASE_URL:
        process.env['DATABASE_URL'] ??
        'postgresql://vendaguard:vendaguard_dev_only@127.0.0.1:5432/vendaguard',
    },
  },
})
