# Estado da implementação

| Item           | Valor                                                                |
| -------------- | -------------------------------------------------------------------- |
| Versão         | v0.1.0                                                               |
| Etapa          | 01 de 20 — Fundação técnica e governança                             |
| Estado do gate | **PASS**                                                             |
| Atualizado em  | 2026-12-02                                                           |
| Baseline       | [docs/quality/baselines/v0.1.0.md](docs/quality/baselines/v0.1.0.md) |

Todos os critérios do gate foram verificados com evidência real: localmente no Windows (serviços
nativos, inclusive após reinício) e na CI em Linux (infraestrutura de referência em containers).
Não há defeito conhecido em aberto. A etapa está pronta para revisão independente; a Etapa 02 não
foi iniciada.

## Escopo da etapa

Estabelecer a fundação técnica: monorepo, aplicação web e worker mínimos, configuração tipada,
segurança inicial, infraestrutura local, testes, CI, governança de qualidade e baseline.
Fora do escopo: identidade visual, landing page, autenticação, domínio, scanner, monitoramento.

### Alteração de requisito (2026-12-01)

O desenvolvimento local **não depende de Docker**. PostgreSQL nativo é a opção principal;
Prisma Postgres Local (PGlite) é alternativa opcional para desenvolvimento e testes isolados;
Memurai ou Redis via WSL para Redis. O Docker Compose permanece para CI, implantação e outros
desenvolvedores. Testes de integração usam serviços reais e benchmarks usam PostgreSQL real.
Nenhum critério de qualidade foi reduzido.

## Infraestrutura instalada nesta máquina (2026-12-02)

| Item                 | Valor                                                                                                                         |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| PostgreSQL           | 18.7 (instalador oficial EDB 18.7-2), serviço `postgresql-x64-18`, porta 5432                                                 |
| Memurai Developer    | 4.1.2 (API Redis 7.2.5), serviço `Memurai`, porta 6379                                                                        |
| Componentes omitidos | pgAdmin e StackBuilder; regra de firewall do Memurai                                                                          |
| Papel da aplicação   | `vendaguard`: sem superusuário, sem `CREATEDB`, sem `CREATEROLE`                                                              |
| Banco                | `vendaguard`, dono `vendaguard`, UTF8; `PUBLIC` sem privilégios                                                               |
| Autenticação         | `pg_hba.conf`: somente `127.0.0.1` e `::1`, `scram-sha-256`                                                                   |
| Escuta               | PostgreSQL: `127.0.0.1` e `::1`. Memurai: `127.0.0.1`. Verificado após o reinício                                             |
| Credenciais          | `DATABASE_URL` com senha aleatória no `.env` (ignorado pelo Git); senha do superusuário em `%APPDATA%\postgresql\pgpass.conf` |

O winget estava inacessível no momento da instalação (o DNS do provedor não respondia). Foram
usados os mesmos instaladores oficiais apontados pelos manifestos do winget, com SHA-256 conferido
contra o manifesto e assinatura digital válida (EnterpriseDB Corporation; Janea Systems, Inc.).

## O que foi efetivamente testado

| Verificação                                                                                                 | Resultado                   | Evidência                                                                                                                                                       |
| ----------------------------------------------------------------------------------------------------------- | --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm install --frozen-lockfile` em clone limpo                                                             | Aprovado (33,7 s)           | Commit `68d1bb9`                                                                                                                                                |
| `pnpm check` em clone limpo                                                                                 | Aprovado, código 0 (41,5 s) | Idem                                                                                                                                                            |
| `pnpm check` após a instalação nativa                                                                       | Aprovado, código 0 (34,9 s) | 63 aprovados, 1 ignorado; 24 E2E                                                                                                                                |
| `pnpm audit`                                                                                                | Aprovado                    | 0 vulnerabilidades                                                                                                                                              |
| `pnpm infra:check` — PostgreSQL 18.7 nativo                                                                 | Aprovado                    | Conexão, escrita com COMMIT, leitura e limpeza                                                                                                                  |
| `pnpm infra:check` — Memurai (API Redis 7.2.5)                                                              | Aprovado                    | Escrita, leitura, limpeza, `noeviction`                                                                                                                         |
| Operações Redis exigidas pelo BullMQ, contra o Memurai                                                      | Aprovado (12 de 12)         | Lua com `cjson`/`cmsgpack`, `EVALSHA`, `MULTI/EXEC`, listas e sorted sets bloqueantes, streams                                                                  |
| Prisma Postgres Local — conectividade real                                                                  | Aprovado com restrições     | PostgreSQL 17.5 (PGlite)                                                                                                                                        |
| CI — job de qualidade (Linux)                                                                               | Aprovado                    | [Execução 46783793526](https://github.com/Caayu/venda-guard/actions/runs/46783793526), commit `846019d`                                                         |
| CI — teste de `SIGTERM` no Linux                                                                            | Aprovado                    | 64 de 64 testes, 0 ignorados                                                                                                                                    |
| CI — job de infraestrutura (Docker Compose)                                                                 | Aprovado                    | PostgreSQL 18.7 e Redis 8.10.3 saudáveis; `pnpm infra:check` com código 0; portas só em loopback. A execução anterior (`c825eb1`) reprovou e motivou a correção |
| Serviços funcionais após reinício (sem reiniciar a máquina)                                                 | Aprovado                    | Novos processos nos dois serviços; `pnpm infra:check` com código 0                                                                                              |
| PostgreSQL restrito a loopback (em vigor)                                                                   | Aprovado                    | Escuta somente em `127.0.0.1:5432` e `[::1]:5432`                                                                                                               |
| Worker, `next dev`, regras de lint, barreira `server-only`, boot com configuração inválida, inspeção visual | Aprovado                    | Verificações da primeira entrega, sem alteração de código desde então                                                                                           |

## Métricas

Resumo; valores completos na [baseline](docs/quality/baselines/v0.1.0.md). As métricas de frontend
não foram remedidas porque nenhum arquivo de frontend foi alterado.

| Métrica                               | Meta                   | Resultado             | Status     |
| ------------------------------------- | ---------------------- | --------------------- | ---------- |
| Erros de TypeScript                   | 0                      | 0                     | OK         |
| Erros / warnings de lint              | 0 / 0                  | 0 / 0                 | OK         |
| Testes reprovados                     | 0                      | 0                     | OK         |
| Vulnerabilidades críticas             | 0                      | 0                     | OK         |
| Secrets versionados                   | 0                      | 0                     | OK         |
| Cobertura de linhas (Windows / Linux) | registrar              | 91,56% / 98,79%       | Registrado |
| JavaScript inicial comprimido         | ≤ 180 KB               | 135,3 KB              | OK         |
| Lighthouse mobile (mediana de 3)      | registrar              | 100 / 100 / 100 / 100 | Registrado |
| Infraestrutura local validada         | `pnpm infra:check` = 0 | código 0              | OK         |
| Infraestrutura após reinício          | `pnpm infra:check` = 0 | código 0              | OK         |
| CI                                    | todos os jobs verdes   | 2 de 2                | OK         |

## Critérios do gate da Etapa 01

| Critério                                                | Estado                                                                    |
| ------------------------------------------------------- | ------------------------------------------------------------------------- |
| Todos os comandos obrigatórios funcionam                | Atendido                                                                  |
| Instalação reproduzível                                 | Atendido                                                                  |
| Aplicação web executa corretamente                      | Atendido                                                                  |
| Fundação do worker é executável                         | Atendido                                                                  |
| TypeScript com zero erros                               | Atendido                                                                  |
| Lint com zero erros e warnings                          | Atendido                                                                  |
| Formatação aprovada                                     | Atendido                                                                  |
| Todos os testes obrigatórios aprovados                  | Atendido                                                                  |
| Build de produção aprovado                              | Atendido                                                                  |
| Infraestrutura necessária validada                      | Atendido — nativa (Windows, inclusive após reinício) e de referência (CI) |
| Sem secrets versionados                                 | Atendido                                                                  |
| Sem vulnerabilidades críticas conhecidas sem tratamento | Atendido                                                                  |
| Baseline com evidências reais                           | Atendido                                                                  |
| Roadmap e regras de qualidade registrados               | Atendido                                                                  |
| Nenhuma funcionalidade fora do escopo antecipada        | Atendido                                                                  |

## Regressões

Nenhuma regressão identificada nesta rodada: `pnpm check` passou com os mesmos totais de testes e
nenhum arquivo de frontend foi alterado. A única regressão da etapa (+2,67% de JavaScript inicial,
aceita) está registrada na baseline.

## Defeitos

Em aberto: nenhum conhecido. Corrigidos durante a etapa:

- **Health check do Redis no `compose.yaml`** (achado pela CI): usava `grep --quiet`, que o
  BusyBox do Alpine não aceita. Trocado por comparação em shell POSIX e confirmado pela execução seguinte da CI.
- **Página 404 inconsistente** (achada na inspeção visual): corrigida e coberta por testes E2E.
- **Vulnerabilidade alta em dependência transitiva** (GHSA-7589-6fvf-x4pw): tratada com override.

## Pendências

**Intencionalmente adiadas**

- Prisma ORM (schema, migrations, client): primeira etapa com entidades de domínio. O papel
  `vendaguard` não tem `CREATEDB`; o banco-sombra do `prisma migrate dev` exigirá decidir entre
  conceder esse privilégio ou criar um banco-sombra dedicado.
- Collation do banco: o cluster nativo usa `Portuguese_Brazil.1252` e o container da CI usa a
  locale padrão da imagem. Definir uma collation idêntica entre ambientes antes do primeiro schema.
- Teste de integração com o BullMQ real: Etapa 11. Hoje estão comprovados os comandos, não a biblioteca.
- Endpoint de readiness, thresholds de cobertura de domínio, E2E em Firefox e WebKit, revisão da CSP.
- Gates de SSRF, isolamento de navegador e egress: Etapas 05 e 10.

**Limitações conhecidas**

- O Memurai Developer encerra após 10 dias de execução contínua e precisa ser reiniciado.
- O Memurai implementa a API do Redis 7.2; a referência do projeto (CI) é o Redis 8.
- O Prisma Postgres Local é PostgreSQL 17.5; a referência é o 18.
- Três plugins do ESLint ainda não declaram suporte ao ESLint 10 em `peerDependencies`.
