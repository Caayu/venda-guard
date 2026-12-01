# Gates de qualidade

Contrato permanente de qualidade do VendaGuard. Vale para todas as etapas do
[ROADMAP.md](../../ROADMAP.md). Uma etapa só recebe `PASS` quando todos os gates aplicáveis a ela
são atendidos com evidência medida.

## Estados possíveis de uma etapa

| Estado    | Significado                                                                                       |
| --------- | ------------------------------------------------------------------------------------------------- |
| `PASS`    | Todos os requisitos obrigatórios foram validados com evidência real.                              |
| `FAIL`    | Pelo menos um requisito obrigatório foi verificado e não foi atendido.                            |
| `BLOCKED` | Pelo menos um requisito obrigatório não pôde ser verificado (por exemplo, limitação de ambiente). |

Não existe "PASS com ressalvas" para requisito obrigatório. Etapa `FAIL` ou `BLOCKED` não avança.

## 1. Engenharia (todas as etapas)

| Gate                                              | Meta     | Como verificar                                                 |
| ------------------------------------------------- | -------- | -------------------------------------------------------------- |
| Erros de TypeScript                               | 0        | `pnpm typecheck`                                               |
| Erros de lint                                     | 0        | `pnpm lint`                                                    |
| Warnings de lint                                  | 0        | `pnpm lint` (`--max-warnings 0`)                               |
| Arquivos fora do padrão de formatação             | 0        | `pnpm format:check`                                            |
| Testes executados com falha                       | 0        | `pnpm test`, `pnpm test:e2e`                                   |
| Testes críticos ignorados ou desabilitados        | 0        | Relatórios de teste; todo `skip` exige justificativa no código |
| Build de produção                                 | aprovado | `pnpm build`                                                   |
| Secrets versionados                               | 0        | Revisão do índice do Git; `.gitignore`                         |
| Vulnerabilidades críticas conhecidas não tratadas | 0        | `pnpm audit`                                                   |

`pnpm check` executa formatação, lint, typecheck, testes com cobertura, build e E2E, nessa ordem,
e para na primeira falha.

## 2. Cobertura do domínio (a partir da primeira etapa com regras de negócio)

| Métrica    | Mínimo |
| ---------- | ------ |
| Lines      | 90%    |
| Statements | 90%    |
| Branches   | 85%    |

- A cobertura considera principalmente regras de negócio, autorização, contratos, classificação
  de monitoramentos e incidentes.
- As porcentagens **não** se aplicam a arquivos de configuração, código gerado nem componentes
  puramente apresentacionais.
- Enquanto não houver domínio, a cobertura existente é apenas registrada na baseline. É proibido
  criar regras de domínio artificiais para atingir a meta.
- Quando o domínio existir, os mínimos passam a ser impostos por `coverage.thresholds` no Vitest,
  restritos aos diretórios de domínio.

## 3. Frontend público (páginas comerciais, quando implementadas)

| Métrica                          | Meta                  |
| -------------------------------- | --------------------- |
| Lighthouse Performance (mobile)  | mínimo 95             |
| Lighthouse Accessibility         | objetivo 100          |
| Lighthouse Best Practices        | objetivo 100          |
| Lighthouse SEO                   | objetivo 100          |
| LCP em laboratório               | objetivo ≤ 2,0 s      |
| CLS                              | máximo 0,05           |
| TBT                              | máximo 150 ms         |
| JavaScript inicial comprimido    | máximo inicial 180 KB |
| Erros inesperados no console     | 0                     |
| Violações axe críticas ou graves | 0                     |
| Overflow horizontal acidental    | 0                     |

- INP ≤ 200 ms será avaliado futuramente com dados reais de utilização (não é métrica de laboratório).
- Protocolo de medição Lighthouse: build de produção, três execuções nas mesmas condições,
  registrar os valores individuais e a mediana, a versão do navegador, o modo de execução e o
  perfil de throttling.
- O tamanho de JavaScript é sempre reportado em três formas distintas: bruto, comprimido e
  transferência observada.
- A pontuação de uma página temporária não é evidência de performance de páginas futuras.

## 4. Backend (quando houver operações de dados)

Metas iniciais para operações simples, em ambiente de benchmark documentado:

| Métrica                 | Meta     |
| ----------------------- | -------- |
| P50 de leitura          | ≤ 50 ms  |
| P95 de leitura          | ≤ 150 ms |
| P99 de leitura          | ≤ 300 ms |
| P95 de mutações simples | ≤ 250 ms |

A latência do backend nunca é misturada com a duração de monitoramentos externos: são métricas
separadas, com metas separadas.

## 5. Regressões

Toda regressão relevante é registrada com:

1. Métrica anterior.
2. Métrica atual.
3. Diferença absoluta.
4. Diferença percentual.
5. Explicação.
6. Decisão: correção ou aceitação.

Regras:

- Regressão superior a 5% no JavaScript inicial exige justificativa e aprovação explícita.
- Benchmarks só são comparados quando feitos em condições compatíveis (mesma máquina ou classe de
  máquina, mesmo modo de execução, mesmo perfil de throttling, mesmo estado de cache).
- A referência para comparação é a baseline da versão anterior em `docs/quality/baselines/`.

## 6. Baselines

- Cada etapa que altera código executável grava `docs/quality/baselines/v<versão>.json` (gerado
  por `pnpm baseline`) e um resumo legível `v<versão>.md`.
- Métrica que não pôde ser coletada é registrada como `NOT MEASURED`, com a justificativa.
- Zero nunca representa uma métrica desconhecida. Valores nunca são estimados ou inventados.

## 7. Integração contínua

- A pipeline (`.github/workflows/ci.yml`) reproduz os gates de engenharia e valida a
  infraestrutura Docker.
- "Workflow configurado" e "CI aprovada" são estados diferentes: só se afirma o segundo depois de
  uma execução remota bem-sucedida, com o link da execução.

## 8. Alteração das metas

As metas deste documento só mudam mediante evidência técnica e aprovação explícita do responsável
pelo produto, com registro da mudança (valor anterior, valor novo, motivo, data). Nunca em silêncio.

## 9. Gates específicos já comprometidos

Os gates de SSRF, isolamento de navegador, egress, sessão, multi-tenancy e CSP estão em
[docs/architecture/SECURITY.md](../architecture/SECURITY.md) e são obrigatórios nas etapas ali
indicadas.
