# VendaGuard

O VendaGuard monitora a capacidade de venda de lojas virtuais: identifica problemas técnicos em
páginas de produto, carrinho, checkout e outras etapas da jornada de compra.

**Estado atual:** v0.3.0 — identidade visual e design system (Etapas 02 e 03 de 20). Ainda não
existe funcionalidade de produto. Ver [ROADMAP.md](ROADMAP.md) e [IMPLEMENTATION_STATUS.md](IMPLEMENTATION_STATUS.md).

## Requisitos

| Ferramenta | Versão                                                            |
| ---------- | ----------------------------------------------------------------- |
| Node.js    | 24 LTS (≥ 24.12.0; ver `.node-version`)                           |
| pnpm       | 10.28.2 (fixado em `packageManager`)                              |
| PostgreSQL | 18 — nativo (ver [Infraestrutura local](#infraestrutura-local))   |
| Redis      | API 7 ou superior — Memurai (Windows), Redis via WSL ou container |

Docker **não** é necessário para desenvolver. Ele é uma opção, não uma dependência.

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

O projeto usa PostgreSQL e Redis. As aplicações só conhecem duas variáveis — `DATABASE_URL` e
`REDIS_URL` — então qualquer combinação das opções abaixo funciona. Depois de configurar, valide:

```bash
pnpm infra:check   # conecta de verdade, grava, lê e confere versões; sai com 1 se algo falhar
```

### PostgreSQL

| Opção                                | Uso                                               | `DATABASE_URL`                                                           |
| ------------------------------------ | ------------------------------------------------- | ------------------------------------------------------------------------ |
| **PostgreSQL 18 nativo** (principal) | Tudo, inclusive testes de integração e benchmarks | `postgresql://vendaguard:vendaguard_dev_only@127.0.0.1:5432/vendaguard`  |
| Prisma Postgres Local (PGlite)       | Desenvolvimento e testes isolados                 | `postgres://postgres:postgres@localhost:51214/template1?sslmode=disable` |
| Docker Compose                       | CI e quem preferir containers                     | igual à opção nativa                                                     |

**Nativo no Windows** (o instalador pede elevação e uma senha para o superusuário `postgres`).
Procedimento validado nesta base com o instalador oficial 18.7-2:

```powershell
winget install --id PostgreSQL.PostgreSQL.18

# Papel sem privilégios administrativos, dono apenas do próprio banco.
# Troque <senha> por uma senha sua e use a mesma em DATABASE_URL no .env (nunca versionado).
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -h localhost -U postgres -d postgres `
  -c "ALTER SYSTEM SET listen_addresses = 'localhost'" `
  -c "CREATE ROLE vendaguard LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE PASSWORD '<senha>'" `
  -c "CREATE DATABASE vendaguard OWNER vendaguard" `
  -c "REVOKE ALL ON DATABASE vendaguard FROM PUBLIC"

# Aplica o listen_addresses (PowerShell como administrador):
Restart-Service postgresql-x64-18
```

O instalador deixa o servidor escutando em todas as interfaces; o `ALTER SYSTEM` acima o restringe
a loopback. O `pg_hba.conf` padrão já aceita somente `127.0.0.1` e `::1`, com `scram-sha-256`.

**Prisma Postgres Local** — sem instalação, roda dentro do Node.js:

```bash
pnpm db:local      # mantém o servidor em primeiro plano; Ctrl+C encerra
```

Limitações que impedem seu uso como banco de referência:

- É PGlite: **PostgreSQL 17.5** compilado para WebAssembly, enquanto a referência do projeto é o
  PostgreSQL 18. Recursos exclusivos do 18 não existem nele.
- Todas as conexões compartilham **uma única sessão**: não serve para testes de concorrência.
- Não serve para testes de persistência nem para benchmarks de performance.
- O servidor HTTP auxiliar (porta 51213) escuta em todas as interfaces e não usa HTTPS; use apenas
  em redes confiáveis.

### Redis

| Opção                         | Uso                           | `REDIS_URL`                                   |
| ----------------------------- | ----------------------------- | --------------------------------------------- |
| **Memurai** (nativo, Windows) | Desenvolvimento e testes      | `redis://127.0.0.1:6379`                      |
| Redis via WSL                 | Desenvolvimento e testes      | `redis://127.0.0.1:6379`                      |
| Docker Compose                | CI e quem preferir containers | `redis://:vendaguard_dev_only@127.0.0.1:6379` |

```powershell
# Memurai Developer: gratuito para desenvolvimento, instala como serviço do Windows.
# A edição Developer encerra após 10 dias de execução contínua; basta reiniciar o serviço.
# Por padrão escuta somente em 127.0.0.1. ADD_FIREWALL_RULE=0 evita abrir a porta no firewall.
winget install --id Memurai.MemuraiDeveloper --custom "ADD_FIREWALL_RULE=0"

# ou Redis dentro do WSL (exige uma distribuição instalada):
wsl --install -d Ubuntu
wsl sudo apt-get install --yes redis-server
wsl sudo service redis-server start
```

`pnpm infra:check` exige `maxmemory-policy noeviction` (o padrão do Redis e o requisito das filas
que virão na Etapa 11).

### Docker Compose (opcional)

```bash
pnpm infra:up     # sobe PostgreSQL 18 e Redis 8 e aguarda os health checks
pnpm infra:down   # encerra (os dados permanecem em volumes nomeados)
```

As portas são publicadas somente em `127.0.0.1`. O `compose.yaml` define as versões de referência
do projeto e é o que a CI utiliza.

### O que não é aceito

SQLite, mocks de banco e Redis em memória **não** substituem testes de integração. Testes de
integração usam PostgreSQL e Redis reais; benchmarks usam PostgreSQL real na versão de referência.
Ver [docs/quality/QUALITY_GATES.md](docs/quality/QUALITY_GATES.md).

A aplicação ainda não abre conexões com esses serviços; a infraestrutura fica pronta para as
próximas etapas.

## Comandos

| Comando                 | O que faz                                                         |
| ----------------------- | ----------------------------------------------------------------- |
| `pnpm dev`              | Web (http://localhost:3000) e worker em modo desenvolvimento      |
| `pnpm build`            | Build de produção da web                                          |
| `pnpm lint`             | ESLint, sem tolerância a warnings                                 |
| `pnpm format:check`     | Verifica a formatação (`pnpm format` corrige)                     |
| `pnpm typecheck`        | TypeScript em todos os pacotes                                    |
| `pnpm test`             | Testes unitários e de integração (Vitest)                         |
| `pnpm test:coverage`    | Idem, com relatório de cobertura em `coverage/`                   |
| `pnpm test:e2e`         | Testes E2E (Playwright) contra o build de produção                |
| `pnpm test:e2e:engines` | Interações essenciais (`@engines`) no Firefox e no WebKit         |
| `pnpm check`            | Gate completo: format, lint, tipos, testes, build e E2E           |
| `pnpm audit:deps`       | Auditoria de vulnerabilidades das dependências                    |
| `pnpm infra:check`      | Valida a conectividade real com PostgreSQL e Redis                |
| `pnpm db:local`         | Inicia o Prisma Postgres Local (PGlite)                           |
| `pnpm infra:up`         | Sobe PostgreSQL e Redis via Docker Compose (opcional)             |
| `pnpm baseline`         | Mede a baseline quantitativa e grava em `docs/quality/baselines/` |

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
compose.yaml       PostgreSQL e Redis em containers (opcional; usado pela CI)
```

## Documentação

- [AGENTS.md](AGENTS.md) — regras permanentes para agentes e contribuidores
- [DESIGN.md](DESIGN.md) — identidade visual, tokens, componentes e regras de composição
- [docs/architecture/ARCHITECTURE.md](docs/architecture/ARCHITECTURE.md) — fronteiras e decisões
- [docs/architecture/SECURITY.md](docs/architecture/SECURITY.md) — controles, limitações e gates futuros
- [docs/quality/QUALITY_GATES.md](docs/quality/QUALITY_GATES.md) — contrato de qualidade
- [docs/quality/baselines/](docs/quality/baselines/) — medições por versão

## Limitações atuais

- Não há funcionalidade de produto: sem autenticação, banco em uso, scanner, monitoramento ou dashboard.
- A página inicial é temporária; a landing page é a Etapa 04.
- A galeria do design system (`/design-system`) é interna: abre em `pnpm dev` e, no build de
  produção, só com `DESIGN_GALLERY=enabled` e endereço de loopback. Ver [DESIGN.md](DESIGN.md).
- `DATABASE_URL` e `REDIS_URL` são validadas, mas nenhuma conexão é aberta.
- Não há endpoint de readiness — apenas liveness (`/api/health/live`).
- A CSP permite `'unsafe-inline'` em scripts (ver [SECURITY.md](docs/architecture/SECURITY.md)).
- Testes E2E somente em Chromium.
- Não há deploy nem ambiente de produção.
