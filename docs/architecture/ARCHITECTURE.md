# Arquitetura

Estado em v0.1.0 (Etapa 01). Este documento descreve o que existe; o que é intenção futura está
marcado como tal.

## Visão geral

Monorepo pnpm com dois aplicativos e um package compartilhado. Sem Turborepo, sem build
orquestrado: `pnpm workspaces` é suficiente para o tamanho atual.

```
apps/
  web/        Next.js (App Router). Único ponto de entrada HTTP.
  worker/     Processo Node.js separado. Sem HTTP.
packages/
  config/     Validação tipada de variáveis de ambiente, usada por web e worker.
tests/e2e/    Testes Playwright contra o build de produção da web.
scripts/      Medição da baseline quantitativa.
docs/         Arquitetura, segurança, gates de qualidade e baselines.
compose.yaml  PostgreSQL e Redis para desenvolvimento local.
```

## Fronteiras de responsabilidade

| Parte             | Responsável por                                                                                         | Não faz                                                             |
| ----------------- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| `apps/web`        | Páginas públicas, área autenticada, APIs, operações administrativas e integrações comerciais (futuras). | Executar monitoramentos, consumir filas, acessar lojas de clientes. |
| `apps/worker`     | Monitoramentos, filas e notificações (futuros). Hoje: configuração validada e encerramento gracioso.    | Atender HTTP, renderizar interface.                                 |
| `packages/config` | `parseEnv` e schemas de URL reutilizados pelos dois aplicativos.                                        | Conhecer variáveis específicas de um aplicativo; ler `process.env`. |
| Infraestrutura    | PostgreSQL (dados) e Redis (filas, futuramente). Local via Docker Compose.                              | Nenhuma lógica de negócio.                                          |

Regras de dependência:

- `apps/*` podem depender de `packages/*`. O inverso é proibido.
- `apps/web` e `apps/worker` nunca importam um do outro. O que for comum vai para um package.
- Web e worker se comunicarão apenas por banco e fila (a definir nas Etapas 10 e 11), nunca por
  chamada direta.

Um package novo só é criado quando houver código real compartilhado por mais de um aplicativo.

## Política server-first

Regras completas em [AGENTS.md](../../AGENTS.md). Como são auditadas:

| Regra                                        | Mecanismo de auditoria                                                                 |
| -------------------------------------------- | -------------------------------------------------------------------------------------- |
| Páginas e layouts são Server Components      | ESLint (`no-restricted-syntax`) bloqueia `"use client"` nesses arquivos.               |
| Quantidade de Client Components sob controle | `pnpm baseline` conta os arquivos com `"use client"` e grava na baseline.              |
| Secrets nunca chegam ao bundle do navegador  | `import 'server-only'` em `env/server.ts`: o build falha se código client o importar.  |
| Configuração sempre validada                 | ESLint (`no-restricted-properties`) proíbe `process.env` fora dos módulos de ambiente. |
| JavaScript inicial dentro do orçamento       | `pnpm baseline` mede bruto, comprimido e transferido; gate em `QUALITY_GATES.md`.      |
| Páginas públicas estáticas                   | A saída de `next build` lista cada rota como estática (○) ou dinâmica (ƒ).             |

## Configuração de ambiente

Três escopos, validados com Zod na inicialização:

| Escopo            | Módulo                       | Variáveis (v0.1.0)                                                    |
| ----------------- | ---------------------------- | --------------------------------------------------------------------- |
| Pública (web)     | `apps/web/src/env/public.ts` | `NEXT_PUBLIC_APP_URL`                                                 |
| Privada da web    | `apps/web/src/env/server.ts` | `NODE_ENV`, `DATABASE_URL`                                            |
| Privada do worker | `apps/worker/src/env.ts`     | `NODE_ENV`, `DATABASE_URL`, `REDIS_URL`, `WORKER_SHUTDOWN_TIMEOUT_MS` |

- Em desenvolvimento, um único `.env` na raiz alimenta web (carregado em `next.config.ts`),
  worker (`node --env-file-if-exists`) e Docker Compose. Em produção o arquivo não existe e as
  variáveis vêm da plataforma.
- A web valida a configuração privada no boot (`src/instrumentation.ts`). Com configuração
  inválida o servidor responde 500 em todas as rotas — inclusive o liveness — e registra o nome da
  variável rejeitada, nunca o valor.
- O worker encerra com código 1 antes de iniciar se a configuração for inválida.
- `DATABASE_URL` e `REDIS_URL` são validadas, mas **nenhuma conexão é aberta** nesta etapa.

## Aplicação web

- Next.js App Router, Turbopack, React Server Components. Zero Client Components próprios.
- `/` é estática; `/api/health/live` é dinâmica e responde somente `{"status":"ok"}`.
- **Liveness × readiness:** o liveness informa apenas que o processo atende HTTP. Não há endpoint
  de readiness porque a web ainda não usa banco nem Redis; ele será criado junto com a primeira
  dependência real, validando-a de fato.
- Tailwind CSS v4 apenas com a importação base. Sem biblioteca de componentes.

## Worker

- Executado diretamente a partir do TypeScript pelo Node.js 24 (remoção nativa de tipos). Não há
  etapa de build nem transpilador; `tsc --noEmit` faz a checagem de tipos.
- Consequência: o código do worker e de `packages/*` usa apenas sintaxe apagável
  (`erasableSyntaxOnly`) e imports relativos com extensão `.ts`.
- `SIGINT`/`SIGTERM` disparam o encerramento gracioso: executa o cleanup dentro de
  `WORKER_SHUTDOWN_TIMEOUT_MS` e sai com 0; em falha ou estouro de prazo, sai com 1.
- Um timer ocioso mantém o processo vivo até existirem consumidores de fila (Etapa 11).

## Decisões relevantes

| Decisão                            | Motivo                                                                                                                                                                                                          |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| pnpm workspaces sem Turborepo      | Três pacotes pequenos; cache de build ainda não compensa a ferramenta extra.                                                                                                                                    |
| TypeScript 6.0 (não 7.0)           | `typescript-eslint` 8 exige `<6.1` e `eslint-config-next` depende da API do compilador 6.                                                                                                                       |
| ESLint 10                          | O 9 está fora de suporte. O Next.js documenta suporte ao 10 desde `eslint-config-next` 16.4; três plugins transitivos ainda não o declaram em `peerDependencies` (exceção registrada em `pnpm-workspace.yaml`). |
| Playwright 1.65.1 (não 1.65.2)     | A 1.65.2 foi publicada no dia da instalação; a política `minimumReleaseAge` exige 3 dias.                                                                                                                       |
| Prisma não configurado             | Não há entidades; configurar agora exigiria um schema fictício. Fica para a primeira etapa com domínio.                                                                                                         |
| Sem readiness                      | Ver acima: não há dependência real para validar.                                                                                                                                                                |
| CSP estática com `'unsafe-inline'` | Nonce força renderização dinâmica de todas as páginas. Ver [SECURITY.md](SECURITY.md).                                                                                                                          |
| PostgreSQL 18 (não 19)             | O 19.0 acabou de ser lançado; o 18.7 é a linha estável madura.                                                                                                                                                  |
| Worker sem build                   | Node.js 24 executa TypeScript nativamente; menos uma ferramenta para manter.                                                                                                                                    |
| Testes E2E só em Chromium          | Suficiente para validar a fundação. Firefox e WebKit entram com a primeira interface real (Etapa 04).                                                                                                           |
| `skipLibCheck: true`               | Evita falhas causadas por tipos de terceiros; o código próprio continua sob `strict` completo.                                                                                                                  |

## Stack resolvida (v0.1.0)

Versões exatas, fixadas em `package.json`/`pnpm-workspace.yaml` e no `pnpm-lock.yaml`.

| Tecnologia                    | Versão        | Finalidade                                          |
| ----------------------------- | ------------- | --------------------------------------------------- |
| Node.js                       | 24.12.0 (LTS) | Runtime (`.node-version`; `engines` ≥24.12 <25)     |
| pnpm                          | 10.28.2       | Gerenciador de pacotes e workspaces                 |
| Next.js                       | 16.4.6        | Aplicação web (App Router, Turbopack)               |
| React / React DOM             | 19.3.1        | Interface                                           |
| TypeScript                    | 6.0.3         | Tipagem estrita                                     |
| Tailwind CSS                  | 4.3.5         | Estilos                                             |
| Zod                           | 4.6.7         | Validação nas fronteiras de confiança               |
| server-only                   | 0.0.1         | Barreira de build contra vazamento de secrets       |
| ESLint                        | 10.16.0       | Lint                                                |
| typescript-eslint             | 8.74.0        | Regras com informação de tipos                      |
| eslint-config-next            | 16.4.6        | Regras de Next.js, React e acessibilidade           |
| eslint-plugin-eslint-comments | 4.8.1         | Proíbe `eslint-disable` genérico/sem motivo         |
| eslint-config-prettier        | 10.1.9        | Desliga regras de lint que conflitam com o Prettier |
| Prettier                      | 3.10.1        | Formatação                                          |
| prettier-plugin-tailwindcss   | 0.8.1         | Ordem consistente de classes                        |
| Vitest / coverage-v8          | 5.1.2         | Testes unitários e de integração, cobertura         |
| Vite                          | 8.4.0         | Peer dependency obrigatória do Vitest 5             |
| Playwright Test               | 1.65.1        | Testes E2E                                          |
| @axe-core/playwright          | 4.14.1        | Verificação automática de acessibilidade            |
| Lighthouse                    | 13.6.0        | Medição de performance da baseline                  |
| PostgreSQL (imagem Docker)    | 18.7-trixie   | Banco de dados local                                |
| Redis (imagem Docker)         | 8.10.3-alpine | Infraestrutura local para filas futuras             |

Nenhuma biblioteca de gráficos, animação, autenticação, pagamentos ou estado global foi instalada.
