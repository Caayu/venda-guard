# VendaGuard — regras permanentes para agentes

Estas regras valem para qualquer agente (ou pessoa) que altere este repositório, em todas as etapas.
O contrato de qualidade completo está em [docs/quality/QUALITY_GATES.md](docs/quality/QUALITY_GATES.md);
a arquitetura, em [docs/architecture/ARCHITECTURE.md](docs/architecture/ARCHITECTURE.md).

## Antes de escrever código

- Leia `ROADMAP.md` e `IMPLEMENTATION_STATUS.md` para saber em que etapa o projeto está.
- **Este não é o Next.js do seu treinamento.** A versão instalada tem mudanças incompatíveis.
  Consulte a documentação que acompanha o pacote, em `apps/web/node_modules/next/dist/docs/`,
  antes de usar qualquer API do Next.js. Respeite avisos de depreciação.
- Skills disponíveis no projeto: ver [.claude/skills/README.md](.claude/skills/README.md).

## Controle de escopo

- Implemente somente a etapa em andamento. Não antecipe funcionalidades de etapas futuras.
- Não crie abstrações, packages ou dependências para algo que ainda não existe.
- O produto é desenvolvido e operado por uma única pessoa: prefira a solução mais simples que
  atenda ao requisito.
- Toda dependência nova precisa de justificativa registrada em `docs/architecture/ARCHITECTURE.md`.
  Use versões estáveis e exatas; nada de canary, beta ou release candidate.

## Server-first

- Server Components por padrão. `"use client"` só com necessidade comprovada de interatividade,
  no menor componente folha possível.
- `"use client"` é proibido em `page.tsx`, `layout.tsx`, `template.tsx`, `loading.tsx`,
  `default.tsx` e `not-found.tsx` (o lint bloqueia).
- Dados são buscados no servidor. Não use `useEffect` para o que pertence ao servidor.
- Páginas públicas são estáticas sempre que possível; renderização dinâmica só quando necessária.
- Sem providers globais e sem biblioteca de estado global por conveniência.

## Qualidade de código

- TypeScript estrito. Proibido: `any` explícito, `@ts-ignore`, casts inseguros, tratamento
  silencioso de erros e imports circulares.
- Proibido `eslint-disable` genérico. Uma exceção precisa nomear a regra e trazer a justificativa
  na mesma linha (`-- motivo`); o lint exige as duas coisas.
- Valide dados em toda fronteira de confiança (entrada HTTP, ambiente, respostas de terceiros).

## Segurança

- `process.env` só pode ser lido nos módulos de ambiente (`apps/web/src/env/`,
  `apps/worker/src/env.ts`). O restante do código importa a configuração já validada.
- Secrets existem apenas no servidor. Todo módulo que os manipula começa com `import 'server-only'`.
- Somente variáveis `NEXT_PUBLIC_*` chegam ao navegador; nunca coloque um secret nelas.
- Nunca versione `.env` nem credenciais reais. `.env.example` contém apenas valores locais descartáveis.
- Mensagens de erro e logs nunca incluem valores de variáveis de ambiente.
- Endpoints públicos não expõem versão, configuração nem detalhes de infraestrutura.
- Os gates de SSRF, isolamento de navegador e egress
  ([docs/architecture/SECURITY.md](docs/architecture/SECURITY.md)) são obrigatórios antes de
  qualquer código que acesse URLs fornecidas por clientes.

## Testes

- Teste comportamento real, não a existência de funções. Quantidade de testes não é métrica.
- Proibido: `sleep` arbitrário, retries para mascarar instabilidade, assertions desativadas,
  `test.only` e `skip` sem justificativa escrita no próprio teste.
- Os testes E2E rodam contra o build de produção (`pnpm build && pnpm test:e2e`).
- Testes de integração usam PostgreSQL e Redis **reais**. Proibido substituí-los por SQLite, mocks
  de banco ou Redis em memória. O Prisma Postgres Local (PGlite) só vale para desenvolvimento e
  testes isolados; benchmarks e testes de concorrência ou persistência exigem PostgreSQL real.
- O desenvolvimento local não pode passar a depender de Docker.
- Um screenshot não substitui uma inspeção visual: abra a página e olhe.

## Gates e honestidade dos resultados

- **Meça antes de afirmar.** Nenhum número entra em relatório sem ter sido medido nesta execução.
- **Nunca invente resultados.** Métrica não coletada é `NOT MEASURED`, com o motivo. Zero não
  representa "desconhecido".
- Não altere testes, thresholds ou o ambiente para esconder uma falha.
- Antes de encerrar qualquer etapa, execute `pnpm check` e registre o resultado em
  `IMPLEMENTATION_STATUS.md`.
- **Pare quando a etapa estiver reprovada.** Se um requisito obrigatório do gate falhar ou não
  puder ser validado, o estado é `FAIL` ou `BLOCKED`. Não avance para a etapa seguinte e não use
  "PASS com ressalvas" para encobrir falha obrigatória.
- Metas de qualidade só mudam com evidência técnica e aprovação explícita — nunca em silêncio.

## Comandos

```
pnpm dev            # web + worker em modo desenvolvimento
pnpm check          # gate completo: format, lint, tipos, testes+cobertura, build, E2E
pnpm baseline       # mede e grava docs/quality/baselines/v<versão>.json
pnpm infra:check    # valida a conectividade real com PostgreSQL e Redis
pnpm db:local       # Prisma Postgres Local (PGlite), alternativa opcional
pnpm infra:up       # PostgreSQL e Redis via Docker Compose (opcional)
```
