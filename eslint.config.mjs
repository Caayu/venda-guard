import comments from '@eslint-community/eslint-plugin-eslint-comments/configs'
import nextVitals from 'eslint-config-next/core-web-vitals'
import prettier from 'eslint-config-prettier/flat'
import { defineConfig, globalIgnores } from 'eslint/config'
import tseslint from 'typescript-eslint'

// Arquivos do App Router que devem permanecer Server Components.
// `error.tsx` e `global-error.tsx` ficam de fora: o Next.js exige que sejam Client Components.
const serverOnlyRouteFiles = [
  'apps/web/src/app/**/{page,layout,template,default,loading,not-found}.tsx',
]

// Únicos lugares autorizados a ler `process.env` diretamente.
const envBoundaryFiles = [
  'apps/web/src/env/**',
  'apps/web/next.config.ts',
  'apps/worker/src/main.ts',
  // Repassa SystemRoot ao processo filho (exigido pelo Node.js no Windows).
  'apps/worker/src/main.test.ts',
  '*.config.{ts,mjs}',
  'scripts/**',
]

export default defineConfig([
  globalIgnores([
    '**/node_modules/**',
    '**/.next/**',
    '**/next-env.d.ts',
    'coverage/**',
    'playwright-report/**',
    'test-results/**',
    '.vitest/**',
    '.claude/**',
  ]),

  {
    files: ['**/*.{ts,tsx,mts}'],
    extends: [tseslint.configs.strictTypeChecked, tseslint.configs.stylisticTypeChecked],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { fixStyle: 'inline-type-imports', prefer: 'type-imports' },
      ],
      '@typescript-eslint/no-import-type-side-effects': 'error',
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
    },
  },

  {
    files: ['apps/web/**/*.{ts,tsx}'],
    extends: [nextVitals],
    settings: { next: { rootDir: 'apps/web/' } },
    rules: {
      'import/no-cycle': 'error',
    },
  },

  {
    extends: [comments.recommended],
    linterOptions: { reportUnusedDisableDirectives: 'error' },
    rules: {
      'no-console': 'error',
      // Proíbe `eslint-disable` genérico e exige justificativa em toda exceção.
      '@eslint-community/eslint-comments/no-unlimited-disable': 'error',
      '@eslint-community/eslint-comments/require-description': 'error',
      // Toda configuração passa pelos módulos de ambiente validados.
      'no-restricted-properties': [
        'error',
        {
          object: 'process',
          property: 'env',
          message:
            'Não leia process.env diretamente. Use os módulos de ambiente validados (apps/web/src/env, apps/worker/src/env.ts).',
        },
      ],
    },
  },

  {
    files: envBoundaryFiles,
    rules: { 'no-restricted-properties': 'off' },
  },

  {
    // Política server-first: páginas e layouts não podem virar Client Components.
    files: serverOnlyRouteFiles,
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: "Program > ExpressionStatement[directive='use client']",
          message:
            'Server-first: páginas e layouts são Server Components. Extraia a interatividade para um Client Component folha.',
        },
      ],
    },
  },

  prettier,
])
