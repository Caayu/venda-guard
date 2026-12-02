# Estado da implementação

| Item           | Valor                                                                |
| -------------- | -------------------------------------------------------------------- |
| Versão         | v0.1.0                                                               |
| Etapa          | 01 de 20 — Fundação técnica e governança                             |
| Estado do gate | **BLOCKED**                                                          |
| Atualizado em  | 2026-12-01                                                           |
| Baseline       | [docs/quality/baselines/v0.1.0.md](docs/quality/baselines/v0.1.0.md) |

**Motivo do bloqueio:** a infraestrutura exigida não pôde ser validada nesta máquina. Não há
PostgreSQL nativo nem Redis instalados (nem Docker, nem distribuição WSL). Todo o restante do gate
foi verificado e aprovado. O bloqueio é ambiental — não há defeito conhecido no código.

**Para desbloquear:** instalar PostgreSQL 18 e Memurai (ou Redis via WSL), criar o banco conforme
o [README](README.md#infraestrutura-local) e executar `pnpm infra:check` até obter código 0.

## Escopo da etapa

Estabelecer a fundação técnica: monorepo, aplicação web e worker mínimos, configuração tipada,
segurança inicial, infraestrutura local, testes, CI, governança de qualidade e baseline.
Fora do escopo: identidade visual, landing page, autenticação, domínio, scanner, monitoramento.

### Alteração de requisito (2026-12-01)

O desenvolvimento local **não depende mais de Docker**. PostgreSQL nativo é a opção principal;
Prisma Postgres Local (PGlite) é alternativa opcional para desenvolvimento e testes isolados;
Memurai ou Redis via WSL para Redis. O Docker Compose permanece para CI, implantação e outros
desenvolvedores. Testes de integração usam serviços reais (sem SQLite, mocks de banco ou Redis em
memória) e benchmarks usam PostgreSQL real. Nenhum critério de qualidade foi reduzido.

## O que foi implementado

- Monorepo pnpm: `apps/web`, `apps/worker`, `packages/config`.
- TypeScript estrito compartilhado; ESLint 10 com regras de auditoria; Prettier.
- Web (Next.js 16): página inicial temporária, página 404, liveness, headers de segurança,
  configuração pública e privada validadas, falha no boot com configuração inválida.
- Worker: configuração tipada, log estruturado, encerramento gracioso.
- Infraestrutura: execução nativa documentada, `pnpm db:local` (Prisma Postgres Local),
  `pnpm infra:check` (conectividade real) e `compose.yaml` opcional.
- Testes Vitest e Playwright; script de baseline; pipeline de CI.
- Documentação: README, AGENTS, CLAUDE, ROADMAP, arquitetura, segurança e gates de qualidade.
- Três skills de terceiros no escopo do projeto, com procedência registrada.

## O que foi efetivamente testado

| Verificação                                           | Resultado                      | Evidência                                                             |
| ----------------------------------------------------- | ------------------------------ | --------------------------------------------------------------------- |
| `pnpm install --frozen-lockfile` em clone limpo       | Aprovado (33,7 s)              | Executado sobre o commit `68d1bb9`                                    |
| `pnpm check` completo em clone limpo                  | Aprovado, código 0 (41,5 s)    | Idem                                                                  |
| `pnpm format:check`                                   | Aprovado                       | 0 arquivos fora do padrão                                             |
| `pnpm lint`                                           | Aprovado                       | 0 erros, 0 warnings                                                   |
| `pnpm typecheck`                                      | Aprovado                       | 0 erros                                                               |
| `pnpm test` / `pnpm test:coverage`                    | Aprovado                       | 63 aprovados, 0 reprovados, 1 ignorado                                |
| `pnpm build`                                          | Aprovado                       | `/` e 404 estáticas; liveness dinâmica                                |
| `pnpm test:e2e` (build de produção, desktop e mobile) | Aprovado                       | 24 aprovados, 0 reprovados, 0 ignorados                               |
| `pnpm audit`                                          | Aprovado                       | 0 vulnerabilidades em 727 dependências                                |
| Worker executável (`node src/main.ts`)                | Aprovado                       | Inicia e permanece ativo; sai com 1 se a configuração é inválida      |
| Servidor de desenvolvimento (`next dev`)              | Aprovado                       | Responde 200; CSP com `'unsafe-eval'` só em desenvolvimento           |
| Regras de lint de auditoria                           | Aprovado                       | Violações propositais rejeitadas (arquivo descartável)                |
| Barreira `server-only`                                | Aprovado                       | Build falhou ao importar `env/server` de um Client Component          |
| Boot com configuração inválida                        | Aprovado                       | Servidor responde 500 em todas as rotas e não expõe o valor rejeitado |
| Inspeção visual no navegador (desktop e mobile)       | Aprovado                       | Sem erros de console nem falhas de rede; ver "Defeitos"               |
| Prisma Postgres Local — conectividade real            | Aprovado com restrições        | PostgreSQL 17.5 (PGlite); escrita e leitura confirmadas               |
| PostgreSQL 18 nativo — conectividade real             | **Não validado**               | Não instalado (`ECONNREFUSED 127.0.0.1:5432`)                         |
| Redis (Memurai / WSL) — conectividade real            | **Não validado**               | Não instalado (`ECONNREFUSED 127.0.0.1:6379`)                         |
| Docker Compose                                        | **Não validado**               | Docker não instalado                                                  |
| Pipeline de CI                                        | **Configurada, não executada** | Repositório sem remoto                                                |

## Métricas

Resumo; valores completos e protocolo de medição na [baseline](docs/quality/baselines/v0.1.0.md).

| Métrica                          | Meta                   | Resultado             | Status      |
| -------------------------------- | ---------------------- | --------------------- | ----------- |
| Erros de TypeScript              | 0                      | 0                     | OK          |
| Erros / warnings de lint         | 0 / 0                  | 0 / 0                 | OK          |
| Testes reprovados                | 0                      | 0                     | OK          |
| Vulnerabilidades críticas        | 0                      | 0                     | OK          |
| Secrets versionados              | 0                      | 0                     | OK          |
| Cobertura (lines / branches)     | registrar              | 91,56% / 96,96%       | Registrado  |
| JavaScript inicial comprimido    | ≤ 180 KB               | 135,3 KB              | OK          |
| Client Components próprios       | registrar              | 0                     | Registrado  |
| Lighthouse mobile (mediana de 3) | registrar              | 100 / 100 / 100 / 100 | Registrado  |
| LCP / TBT / CLS (mediana)        | registrar              | 764 ms / 40 ms / 0    | Registrado  |
| Infraestrutura validada          | `pnpm infra:check` = 0 | código 1              | **BLOCKED** |

## Critérios do gate da Etapa 01

| Critério                                                | Estado        |
| ------------------------------------------------------- | ------------- |
| Todos os comandos obrigatórios funcionam                | Atendido      |
| Instalação reproduzível                                 | Atendido      |
| Aplicação web executa corretamente                      | Atendido      |
| Fundação do worker é executável                         | Atendido      |
| TypeScript com zero erros                               | Atendido      |
| Lint com zero erros e warnings                          | Atendido      |
| Formatação aprovada                                     | Atendido      |
| Todos os testes obrigatórios aprovados                  | Atendido      |
| Build de produção aprovado                              | Atendido      |
| **Infraestrutura necessária validada**                  | **Bloqueado** |
| Sem secrets versionados                                 | Atendido      |
| Sem vulnerabilidades críticas conhecidas sem tratamento | Atendido      |
| Baseline com evidências reais                           | Atendido      |
| Roadmap e regras de qualidade registrados               | Atendido      |
| Nenhuma funcionalidade fora do escopo antecipada        | Atendido      |

## Bloqueios

| Bloqueio                           | Tipo      | Como resolver                                                                                            |
| ---------------------------------- | --------- | -------------------------------------------------------------------------------------------------------- |
| PostgreSQL 18 nativo não instalado | Ambiental | `winget install --id PostgreSQL.PostgreSQL.18` (pede elevação), criar papel e banco, `pnpm infra:check`. |
| Nenhum Redis disponível            | Ambiental | `winget install --id Memurai.MemuraiDeveloper` (pede elevação) ou Redis via WSL, `pnpm infra:check`.     |
| Docker Compose não validado        | Ambiental | Será validado pelo job `infra` na primeira execução da CI.                                               |

As instruções de instalação nativa do README **não foram executadas nesta máquina**; os
identificadores do winget foram confirmados por `winget search`, mas os comandos em si precisam
ser confirmados na primeira instalação.

## Defeitos

Nenhum defeito conhecido em aberto. Encontrados e corrigidos durante a etapa:

- **Página 404 inconsistente** (achada na inspeção visual): a página padrão do Next.js era
  exibida em inglês e com fundo preto quando o sistema usava tema escuro. Corrigida com
  `not-found.tsx` próprio; testes E2E novos reproduzem o defeito sem a correção.
- **Vulnerabilidade alta em dependência transitiva** (GHSA-7589-6fvf-x4pw, `effect`): tratada com
  override para a versão corrigida.

## Pendências

**Intencionalmente adiadas**

- Prisma ORM (schema, migrations, client): primeira etapa com entidades de domínio.
- Endpoint de readiness: junto com a primeira dependência real da web.
- Thresholds de cobertura impostos pelo Vitest: quando existir código de domínio.
- Testes E2E em Firefox e WebKit: Etapa 04.
- Remoção de `'unsafe-inline'` da CSP: no máximo na Etapa 16.
- Gates de SSRF, isolamento de navegador e egress: Etapas 05 e 10.

**Limitações conhecidas**

- O encerramento do worker por `SIGTERM` só é testado de ponta a ponta no Linux.
- Três plugins do ESLint ainda não declaram suporte ao ESLint 10 em `peerDependencies`.
- O Prisma Postgres Local é PostgreSQL 17.5; a referência do projeto é 18.

**Melhorias opcionais**

- Executar a CI em um remoto para validar o workflow e a infraestrutura de referência.
- Cronometrar os comandos também a frio.
