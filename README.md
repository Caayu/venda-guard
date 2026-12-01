# VendaGuard

O VendaGuard monitora a capacidade de venda de lojas virtuais: identifica problemas técnicos em
páginas de produto, carrinho, checkout e outras etapas da jornada de compra.

**Estado atual:** v0.1.0 — fundação técnica (Etapa 01 de 20). Ainda não existe funcionalidade de
produto. Ver [ROADMAP.md](ROADMAP.md) e [IMPLEMENTATION_STATUS.md](IMPLEMENTATION_STATUS.md).

## Requisitos

| Ferramenta | Versão                                                 |
| ---------- | ------------------------------------------------------ |
| Node.js    | 24 LTS (≥ 24.12.0; ver `.node-version`)                |
| pnpm       | 10.28.2 (fixado em `packageManager`)                   |
| Docker     | Com Docker Compose v2 — para PostgreSQL e Redis locais |

## Stack

Next.js 16 (App Router) · React 19 · TypeScript 6 (strict) · Tailwind CSS 4 · Zod 4 ·
Vitest 5 · Playwright · ESLint 10 · Prettier · pnpm workspaces · PostgreSQL 18 · Redis 8.

Versões exatas e justificativas em [docs/architecture/ARCHITECTURE.md](docs/architecture/ARCHITECTURE.md).

## Instalação

```bash
pnpm install --frozen-lockfile
cp .env.example .env
pnpm exec playwright install chromium   # somente para os testes E2E
```

O `.env` contém apenas credenciais locais descartáveis e nunca é versionado.

## Infraestrutura local

```bash
pnpm infra:up     # sobe PostgreSQL e Redis e aguarda os health checks
pnpm infra:down   # encerra (os dados permanecem em volumes nomeados)
```

As portas são publicadas somente em `127.0.0.1`. A aplicação ainda não abre conexões com esses
serviços; eles estão prontos para as próximas etapas.

## Comandos

| Comando              | O que faz                                                         |
| -------------------- | ----------------------------------------------------------------- |
| `pnpm dev`           | Web (http://localhost:3000) e worker em modo desenvolvimento      |
| `pnpm build`         | Build de produção da web                                          |
| `pnpm lint`          | ESLint, sem tolerância a warnings                                 |
| `pnpm format:check`  | Verifica a formatação (`pnpm format` corrige)                     |
| `pnpm typecheck`     | TypeScript em todos os pacotes                                    |
| `pnpm test`          | Testes unitários e de integração (Vitest)                         |
| `pnpm test:coverage` | Idem, com relatório de cobertura em `coverage/`                   |
| `pnpm test:e2e`      | Testes E2E (Playwright) contra o build de produção                |
| `pnpm check`         | Gate completo: format, lint, tipos, testes, build e E2E           |
| `pnpm audit:deps`    | Auditoria de vulnerabilidades das dependências                    |
| `pnpm baseline`      | Mede a baseline quantitativa e grava em `docs/quality/baselines/` |

## Execução dos testes

```bash
pnpm test             # unitários e integração
pnpm build            # os testes E2E exigem um build atualizado
pnpm test:e2e         # sobe `next start` na porta 3100 e roda em desktop e mobile
```

Relatórios: `coverage/index.html` (cobertura) e `playwright-report/index.html` (E2E).

Um teste de integração do worker (encerramento por `SIGTERM`) é ignorado no Windows, onde não
existem sinais POSIX; ele roda no Linux, inclusive na CI.

## Organização do projeto

```
apps/web/          Aplicação Next.js: páginas, APIs e, futuramente, a área autenticada
apps/worker/       Processo Node.js separado: futuramente monitoramentos, filas e notificações
packages/config/   Validação tipada de variáveis de ambiente, compartilhada
tests/e2e/         Testes Playwright
scripts/           Medição da baseline
docs/architecture/ Arquitetura e segurança
docs/quality/      Gates de qualidade e baselines
.claude/skills/    Skills de terceiros para agentes, com procedência registrada
compose.yaml       PostgreSQL e Redis locais
```

## Documentação

- [AGENTS.md](AGENTS.md) — regras permanentes para agentes e contribuidores
- [docs/architecture/ARCHITECTURE.md](docs/architecture/ARCHITECTURE.md) — fronteiras e decisões
- [docs/architecture/SECURITY.md](docs/architecture/SECURITY.md) — controles, limitações e gates futuros
- [docs/quality/QUALITY_GATES.md](docs/quality/QUALITY_GATES.md) — contrato de qualidade
- [docs/quality/baselines/](docs/quality/baselines/) — medições por versão

## Limitações atuais

- Não há funcionalidade de produto: sem autenticação, banco em uso, scanner, monitoramento ou dashboard.
- A página inicial é temporária; a identidade visual será definida na Etapa 02.
- `DATABASE_URL` e `REDIS_URL` são validadas, mas nenhuma conexão é aberta.
- Não há endpoint de readiness — apenas liveness (`/api/health/live`).
- A CSP permite `'unsafe-inline'` em scripts (ver [SECURITY.md](docs/architecture/SECURITY.md)).
- Testes E2E somente em Chromium.
- A pipeline de CI está configurada, mas ainda não foi executada remotamente.
- Não há deploy nem ambiente de produção.
