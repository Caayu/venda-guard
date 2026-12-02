import { defineConfig, devices } from '@playwright/test'

import base from './playwright.config.ts'

// Suíte adicional: as interações essenciais (marcadas com @engines) no Firefox e no WebKit,
// contra o mesmo build de produção e os mesmos dois servidores da suíte principal. Não
// duplica a suíte inteira: o Chromium continua sendo a engine da suíte completa.
//
// Uso: `pnpm test:e2e:engines` (exige `playwright install firefox webkit`).
// WebKit no Windows não equivale ao Safari num dispositivo Apple: é a mesma engine, com
// outra pilha de renderização, fontes e integração com o sistema.

const galleryURL = 'http://127.0.0.1:3101'
const gallerySpecs = /design-system\.spec\.ts$/
const homeSpecs = /home\.spec\.ts$/

export default defineConfig({
  ...base,
  outputDir: 'test-results/e2e-engines',
  reporter: [['list'], ['json', { outputFile: 'test-results/e2e-engines-results.json' }]],
  grep: /@engines/,
  projects: [
    { name: 'firefox-home', testMatch: homeSpecs, use: { ...devices['Desktop Firefox'] } },
    {
      name: 'firefox-gallery',
      testMatch: gallerySpecs,
      use: { ...devices['Desktop Firefox'], baseURL: galleryURL },
    },
    { name: 'webkit-home', testMatch: homeSpecs, use: { ...devices['Desktop Safari'] } },
    {
      name: 'webkit-gallery',
      testMatch: gallerySpecs,
      use: { ...devices['Desktop Safari'], baseURL: galleryURL },
    },
  ],
})
