import path from 'node:path'

import { defineConfig } from 'vitest/config'

const root = import.meta.dirname

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'config',
          root: path.join(root, 'packages/config'),
          include: ['src/**/*.test.ts'],
          environment: 'node',
        },
      },
      {
        resolve: {
          alias: { '@': path.join(root, 'apps/web/src') },
        },
        test: {
          name: 'web',
          root: path.join(root, 'apps/web'),
          include: ['src/**/*.test.ts'],
          environment: 'node',
        },
      },
      {
        test: {
          name: 'worker',
          root: path.join(root, 'apps/worker'),
          include: ['src/**/*.test.ts'],
          environment: 'node',
        },
      },
    ],
    coverage: {
      provider: 'v8',
      // O worker é testado como processo filho real (apps/worker/src/main.test.ts).
      autoAttachSubprocess: true,
      include: ['apps/*/src/**/*.{ts,tsx}', 'packages/*/src/**/*.ts'],
      exclude: [
        '**/*.test.ts',
        '**/*.d.ts',
        // Componentes puramente apresentacionais: validados pelos testes E2E (QUALITY_GATES.md §2).
        'apps/web/src/app/**/*.tsx',
        'apps/web/src/components/**/*.tsx',
        // Dados demonstrativos da galeria e configuração de fontes do next/font: sem lógica.
        'apps/web/src/app/design-system/_gallery/**',
        'apps/web/src/fonts/**',
      ],
      reporter: ['text', 'json-summary', 'html'],
      reportsDirectory: path.join(root, 'coverage'),
    },
  },
})
