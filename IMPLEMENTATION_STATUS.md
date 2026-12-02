# Estado da implementação

| Item          | Valor                                                                                                                    |
| ------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Versão        | v0.3.1 (excellence pass das Etapas 02 e 03) — encerrada                                                                  |
| Etapas        | 02 (identidade visual) e 03 (design system) de 20                                                                        |
| Gate técnico  | **PASS** — local e CI (inclusive Firefox e WebKit no Linux)                                                              |
| Gate visual   | **APROVADO pelo proprietário** em 2026-12-02, por inspeção direta no navegador                                           |
| CI            | `52de353`: aprovada, 3 de 3 jobs ([execução 46815410342](https://github.com/Caayu/venda-guard/actions/runs/46815410342)) |
| Atualizado em | 2026-12-02                                                                                                               |
| Baseline      | [docs/quality/baselines/v0.3.1.md](docs/quality/baselines/v0.3.1.md)                                                     |
| Evidências    | [docs/quality/evidence/v0.3.1](docs/quality/evidence/v0.3.1/)                                                            |

As Etapas 02 e 03 estão em **PASS**. A Etapa 04 pode começar.

## Encerramento da v0.3.1 (2026-12-02)

### Aprovação visual

O proprietário inspecionou a identidade visual da v0.3.1 diretamente no navegador e a **aprovou
oficialmente** em 2026-12-02: a direção "Fluxo protegido" está preservada como identidade do
produto. A aprovação é do proprietário e não é uma nota: a autoavaliação (80/100) e a revisão
independente (70/95) registradas na rubrica abaixo permanecem como foram medidas, sem alteração
retroativa.

### Pendências técnicas resolvidas

| Pendência                                 | Resolução                                                                                                                                                        | Evidência                                                                                   |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Galeria longa (LCP e TBT acima das metas) | Uma rota por seção: `/design-system` (visão geral) e seis seções. Os componentes foram reaproveitados; o módulo de monitoramento foi separado em três arquivos.  | Lighthouse abaixo                                                                           |
| Menu lateral sem a seção atual            | Navegação por rotas, com `aria-current="page"` e traço de fluxo na seção ativa, sem Client Component novo                                                        | Teste E2E "a navegação marca a seção atual em cada rota"                                    |
| Acesso restrito em todas as rotas         | Barreira única (`_gallery/access.ts`) no layout do segmento (cobre rotas futuras) e em cada página                                                               | E2E: 404 com `noindex` em 10 endereços no servidor público, inclusive uma seção inexistente |
| `noindex`                                 | `robots: noindex, nofollow` no layout de `/design-system`, herdado por todas as rotas                                                                            | E2E em cada uma das 7 rotas                                                                 |
| Firefox BLOCKED no Windows                | Novo job `engines` na CI (Ubuntu 24.04): Firefox e WebKit com os testes `@engines`, contra o build de produção                                                   | CI: Firefox 40 de 40, WebKit 40 de 40                                                       |
| Testes adaptados sem perder detecção      | Carregamento, axe, nome acessível e alvos de 24 px passaram a rodar em **cada** rota; varredura de 8 larguras em 8 páginas (eram 2); 4 testes novos de navegação | `pnpm check`: 248 E2E aprovados, 1 ignorado (o mesmo, justificado)                          |

### Galeria por rota — Lighthouse (build de produção, 3 execuções, mesmo protocolo da baseline)

| Rota                           | LCP (ms)          | Mediana | TBT (ms)     | Mediana | CLS | Performance / A11y / BP |
| ------------------------------ | ----------------- | ------- | ------------ | ------- | --- | ----------------------- |
| `/design-system`               | 914 / 924 / 926   | 924     | 48 / 39 / 41 | 41      | 0   | 100 / 100 / 100         |
| `/design-system/identidade`    | 906 / 930 / 933   | 930     | 40 / 39 / 39 | 39      | 0   | 100 / 100 / 100         |
| `/design-system/fundamentos`   | 935 / 940 / 936   | 936     | 54 / 20 / 41 | 41      | 0   | 100 / 100 / 100         |
| `/design-system/componentes`   | 936 / 906 / 937   | 936     | 23 / 22 / 23 | 23      | 0   | 100 / 100 / 100         |
| `/design-system/monitoramento` | 906 / 906 / 906   | 906     | 45 / 47 / 43 | 45      | 0   | 100 / 100 / 100         |
| `/design-system/composicao`    | 931 / 931 / 1.387 | 931     | 23 / 23 / 23 | 23      | 0   | 100 / 100 / 100         |
| `/design-system/textos-longos` | 768 / 768 / 772   | 768     | 40 / 39 / 39 | 39      | 0   | 100 / 100 / 100         |

Metas: LCP mediano ≤ 1.200 ms, TBT mediano ≤ 100 ms, CLS ≤ 0,05 — **atendidas em todas as rotas**
(antes: página única com LCP 1.248 ms e TBT 146 ms). SEO 63 em todas, pelo `noindex` intencional.
Benchmark index entre 3.676 e 3.770. A execução 3 de `/composicao` (1.387 ms) é um valor isolado;
a mediana é a métrica do gate.

### CI do encerramento

| Execução                                                                     | Commit                             | Resultado                                                                                                                                                                                                                                                                          |
| ---------------------------------------------------------------------------- | ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [46811184912](https://github.com/Caayu/venda-guard/actions/runs/46811184912) | `5fa7dc2`                          | Aprovada (qualidade e infraestrutura)                                                                                                                                                                                                                                              |
| [46813484360](https://github.com/Caayu/venda-guard/actions/runs/46813484360) | `d5f347b`                          | Qualidade e infraestrutura aprovadas; `engines` **cancelado** aos 15 min, ainda instalando as dependências de sistema do Firefox e do WebKit (espelho apt lento). Os testes não chegaram a rodar                                                                                   |
| [46815410342](https://github.com/Caayu/venda-guard/actions/runs/46815410342) | `52de353` (prazo do job em 40 min) | **Aprovada, 3 de 3 jobs.** Qualidade: E2E Chromium 248 aprovados e 1 ignorado, cobertura de linhas 97,84% no Linux, 0 vulnerabilidades. Engines: Firefox 40 de 40 e WebKit 40 de 40 (18 min, dos quais ~14 instalando dependências). Infraestrutura: PostgreSQL 18 e Redis 8 reais |

O Firefox deixa de estar BLOCKED: as interações essenciais foram validadas na CI, no Linux. No
Windows de desenvolvimento ele continua sem iniciar; a validação dele passa a ser a da CI.

### Outros resultados do encerramento

- `pnpm check`: código 0 em 78 s. Vitest 209 de 209 (1 ignorado: SIGTERM no Windows), cobertura
  de linhas 95,25%; E2E 248 aprovados e 1 ignorado.
- Leitor de tela real: continua **NOT TESTED** (NVDA não instalado; nada foi declarado).
- A melhoria de performance do lint foi preservada (nenhuma regra ou configuração do ESLint mudou).

## Escopo entregue (v0.3.1)

- **Nova direção artística "Fluxo protegido"**, pedida pelo proprietário durante a execução:
  linguagem visual inspirada na Stripe, com marca própria. Névoa fria, tinta e ação em
  azul-noite, índigo para links e foco, gradiente aurora com propósito (faixa de composição sob
  malha de pontos, ladrilho da marca, trecho percorrido da jornada, minisséries), visor noturno
  para o estado, sombras frias em camadas. Detalhes em [DESIGN.md](DESIGN.md).
- **Marca:** o traço da jornada e o ponto mantidos, agora recortados num ladrilho aurora; nove SVG
  e favicon regenerados; testes de geometria e de paradas do gradiente.
- **Tokens:** paleta nova (46 primitivas, 37 tokens semânticos), contexto inverso com 24 tokens
  redefinidos, escala tipográfica com espaçamento por tamanho, raios e elevações revistos.
- **Monitoramento:** jornada com fluxo contínuo de luz até a falha, estação decisiva com motivo,
  duração por etapa, layout por largura do contêiner; sismógrafo com bloco do incidente, viradas
  de dia e rótulos responsivos ao contêiner; incidente com medidor de severidade próprio (barras),
  estado separado, evidência e duração; métrica com minissérie.
- **Dados demonstrativos coerentes:** a composição conta uma história só (falhas desde 05:00,
  incidente aberto, jornada interrompida, verificação por hora); "Ticket médio observado"
  substituído por "Preço no carrinho de teste"; consequências sempre potenciais.
- **UX:** saídas animadas sem corrida no diálogo (fica modal e inerte até fechar) e no menu
  (itens fechando não recebem clique); tooltip só com entrada animada (reabertura rápida segura);
  abas com `urlParam` (acesso direto, atualização, Voltar/Avançar, valor inválido, outros
  parâmetros e fragmento preservados); indicador de abas fora da área visível.
- **Engenharia:** lint de 63,0 s para 17,3 s (mediana, mesma árvore) sem desligar regra; ciclos
  pelo alias `@/` passaram a ser detectados; suíte adicional `pnpm test:e2e:engines` (Firefox e
  WebKit); cobertura de linhas de 92,59% para 95,25%.

## Gates

| Gate                                                   | Meta                     | Resultado                                                  | Estado      |
| ------------------------------------------------------ | ------------------------ | ---------------------------------------------------------- | ----------- |
| `pnpm check` (format, lint, tipos, testes, build, E2E) | código 0                 | código 0 (65 s)                                            | OK          |
| Erros de TypeScript / lint / warnings                  | 0 / 0 / 0                | 0 / 0 / 0                                                  | OK          |
| Testes unitários                                       | 100% dos aplicáveis      | 209 de 209; 1 ignorado (SIGTERM, inexistente no Windows)   | OK          |
| E2E Chromium                                           | 100% dos aplicáveis      | 125 de 125; 1 ignorado (44 px só no projeto mobile)        | OK          |
| E2E WebKit (interações essenciais)                     | 100%                     | 22 de 22 (e 66 de 66 com 3 repetições)                     | OK          |
| E2E Firefox (interações essenciais)                    | executar                 | não inicia neste Windows (`mozglue`, ativação lado a lado) | **BLOCKED** |
| Cobertura de linhas                                    | objetivo ≥ 95%           | 95,25%                                                     | OK          |
| `pnpm audit`                                           | 0 não tratadas           | 0 vulnerabilidades (769 dependências)                      | OK          |
| Violações axe (todas as severidades)                   | 0                        | 0 — Chromium desktop e mobile, WebKit                      | OK          |
| Contraste (texto 4,5; grande e indicadores 3)          | todos os pares           | 77 de 77 (47 do tema claro + 30 do visor)                  | OK          |
| Página pública: JS inicial comprimido                  | ≤ 138.240 B              | 138.173 B                                                  | OK          |
| Página pública: LCP / TBT / CLS (medianas)             | ≤ 1.000 ms / ≤ 50 ms / 0 | 768 ms / 37 ms / 0                                         | OK          |
| Página pública: Lighthouse                             | 100 / 100 / 100 / 100    | 100 / 100 / 100 / 100 (3 de 3)                             | OK          |
| Galeria: LCP mediano                                   | ≤ 1.200 ms               | 1.248 ms (+11,5% vs. v0.3.0)                               | **FAIL**    |
| Galeria: TBT mediano                                   | ≤ 100 ms                 | 146 ms (286 / 129 / 146)                                   | **FAIL**    |
| Galeria: CLS / Accessibility / Best Practices          | ≤ 0,05 / 100 / 100       | 0 / 100 / 100                                              | OK          |
| Galeria inacessível no servidor público                | 404                      | 404 (teste E2E)                                            | OK          |
| Páginas e layouts com `"use client"`                   | 0                        | 0 (4 Client Components folha, os mesmos da v0.3.0)         | OK          |
| Erros de console / falhas de rede                      | 0                        | 0                                                          | OK          |
| Overflow, cortes e sobreposições                       | 0                        | 0 em 8 larguras × 2 páginas                                | OK          |
| Dependências novas                                     | justificadas             | nenhuma                                                    | OK          |

**Por que a galeria falha em LCP e TBT** (detalhes na baseline): página interna única de
~12.000 px, 2.765 elementos e 77 KB de HTML comprimido (43 KB de payload RSC). O LCP coincide com
o primeiro paint e espera o documento inteiro; o TBT vem de estilo/layout e hidratação dessa
árvore e varia de 50 a 286 ms entre medições do mesmo build. `content-visibility` foi testado
(TBT mediano 57 ms) e revertido, porque tornava a geometria fora da tela irreal e quebrava os
testes de sobreposição e o axe. **Decisão pendente do proprietário:** aceitar a regressão da
página interna (as metas só mudam com aprovação explícita) ou dividir a galeria em rotas por seção.

## Acessibilidade

| Verificação                                     | Resultado                                                                                    |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------- |
| axe (inclui hierarquia de headings e landmarks) | 0 violações em `/`, 404 e galeria; Chromium desktop e mobile; WebKit                         |
| Contraste dos tokens                            | 77 pares verificados nos testes (tema claro e visor noturno)                                 |
| Nome acessível, alvos ≥ 24 px, 44 px no mobile  | Testes E2E                                                                                   |
| Teclado                                         | Tab, setas, Home/End, Enter, Espaço, Escape: Chromium (suíte completa) e WebKit (essenciais) |
| Diálogo                                         | Foco preso, fundo inerte, Escape, retorno do foco, saída sem cliques, `returnValue`          |
| Menu e tooltip                                  | Escape, retorno do foco, saída sem itens interativos, reabertura rápida                      |
| Abas                                            | Setas, URL, Voltar/Avançar, aba ativa visível                                                |
| Movimento reduzido                              | Transições ~0 — **corrigido:** o fundo do diálogo (`::backdrop`) ficava fora da regra        |
| Estado só por cor                               | 0: formas de estado, medidor de severidade em barras e texto                                 |
| Leitor de tela real                             | **NOT TESTED** — NVDA não instalado; instalação não autorizada nesta execução                |
| Firefox                                         | **BLOCKED** (ver gates)                                                                      |
| Safari em dispositivo Apple                     | **NOT TESTED** — WebKit no Windows não equivale                                              |

Não declaramos conformidade integral com o WCAG 2.2 AA: falta leitor de tela real e Firefox.

## Defeitos encontrados e corrigidos nesta execução

| Defeito                                                                                         | Como apareceu                     |
| ----------------------------------------------------------------------------------------------- | --------------------------------- |
| Clique na aba sincronizada criava duas entradas no histórico (o primeiro Voltar não funcionava) | Teste E2E de Voltar/Avançar       |
| Reabrir o tooltip durante a saída o fechava (evento de abertura do Radix)                       | Teste E2E do tooltip              |
| Fundo do diálogo ignorava `prefers-reduced-motion`                                              | Revisão independente das capturas |
| Item destrutivo do menu aparecia neutro (classes de cor conflitantes)                           | Revisão independente              |
| Botão em carregamento com texto a ~2,3:1                                                        | Revisão independente              |
| Composição contraditória (frequência, histórico e incidente não batiam)                         | Auditoria                         |
| Ciclos de importação pelo alias `@/` nunca eram detectados pelo lint                            | Sonda durante a correção do lint  |

## Avaliação visual (rubrica)

| Critério                   | v0.3.0 (auto) | v0.3.1 autoavaliação | Revisão independente (2ª leitura) | Por que não é nota máxima                                                             |
| -------------------------- | ------------- | -------------------- | --------------------------------- | ------------------------------------------------------------------------------------- |
| Identidade e originalidade | 17/20         | 15/20                | 13/20                             | A faixa diagonal, o título bicolor e o símbolo em ladrilho ainda lembram a referência |
| Hierarquia e composição    | 14/15         | 12/15                | 12/15                             | Grades 2+1; abertura num formato conhecido                                            |
| Tipografia e legibilidade  | 9/10          | 8/10                 | 8/10                              | Rótulos de 12 px nos eixos; quebras de rótulo em 768 px                               |
| Consistência e acabamento  | 9/10          | 8/10                 | 7/10                              | Botão principal azul-noite próximo do visor azul-noite                                |
| Usabilidade                | 13/15         | 12/15                | 11/15                             | Menu lateral não marca a seção atual; galeria muito longa                             |
| Responsividade             | 9/10          | 8/10                 | 7/10                              | Colunas da jornada irregulares em 768 px; minisséries desalinhadas em 390 px          |
| Clareza da comunicação     | 9/10          | 9/10                 | 8/10                              | "Disponibilidade" e "concluíram a jornada" são a mesma medida com dois nomes          |
| Acessibilidade             | 4/5           | 4/5                  | 4/5                               | Sem leitor de tela real e sem Firefox                                                 |
| Microinterações            | 4/5           | 4/5                  | não avaliável por imagens         | Não verificadas em dispositivos físicos                                               |
| **Total**                  | **88/100**    | **80/100**           | **70/95** (1ª leitura: 63/95)     |                                                                                       |

A autoavaliação da v0.3.0 (88) e a da v0.3.1 (80) usam régua diferente: a v0.3.1 foi revisada
contra o padrão pedido agora (referência Stripe), por um revisor independente que não recebeu a
nota-alvo. A diferença visual entre as versões está nas comparações lado a lado. **A aprovação
visual pertence ao proprietário.**

## Pendências e limitações

- Metas de LCP e TBT da galeria interna não atingidas (decisão pendente, ver acima).
- Firefox BLOCKED neste Windows; leitor de tela real NOT TESTED.
- Menu lateral da galeria sem marcação da seção atual: a versão só com CSS (`:target-current`)
  gerava avisos no otimizador de CSS do build e foi retirada; a versão com JavaScript exigiria um
  quinto Client Component.
- CI não executada para a v0.3.1 (push não autorizado). A suíte `test:e2e:engines` não está na CI.
- A página pública continua temporária (a landing é a Etapa 04); recebeu só tokens, marca e a
  faixa decorativa.

---

## Histórico — v0.3.0 (Etapas 02 e 03)

Todos os gates obrigatórios foram verificados com evidência medida nesta execução. A rubrica
visual é autoavaliação e ficou em 88/100, abaixo da meta de 90: a aprovação de design depende da
revisão externa. A Etapa 04 **não** foi iniciada.

### Escopo entregue

- **Etapa 02 — identidade:** símbolo, wordmark, assinatura, versões reversa e monocromáticas,
  favicon (`docs/brand/`, `app/icon.svg`), paleta institucional e semântica, sistema tipográfico,
  iconografia e linguagem visual de monitoramento. Três direções avaliadas; decisão em
  [DESIGN.md](DESIGN.md).
- **Etapa 03 — design system:** tokens semânticos no Tailwind, 25 componentes fundamentais, 4
  componentes de identidade do produto e a galeria interna `/design-system`, bloqueada fora de
  loopback.
- Fora do escopo e não implementado: landing page definitiva, autenticação, scanner, domínio,
  dashboard funcional, tema escuro completo.

### Gates obrigatórios

| Gate                                                   | Meta          | Resultado                                          | Estado |
| ------------------------------------------------------ | ------------- | -------------------------------------------------- | ------ |
| `pnpm check` (format, lint, tipos, testes, build, E2E) | código 0      | código 0                                           | OK     |
| Erros de TypeScript                                    | 0             | 0                                                  | OK     |
| Erros / warnings de lint                               | 0 / 0         | 0 / 0                                              | OK     |
| Build de produção                                      | aprovado      | aprovado (`/` estática, `/design-system` dinâmica) | OK     |
| Testes unitários                                       | 100%          | 155 de 155 executados; 1 ignorado (SIGTERM)        | OK     |
| Testes E2E                                             | 100%          | 103 de 103 executados; 1 ignorado (justificado)    | OK     |
| Regressões funcionais                                  | 0             | 0 (os testes da v0.1.0 continuam passando)         | OK     |
| `pnpm audit`                                           | 0 críticas    | 0 vulnerabilidades (769 dependências)              | OK     |
| Violações axe críticas / graves                        | 0 / 0         | 0 / 0 (nenhuma de qualquer severidade)             | OK     |
| Erros inesperados de console / falhas de rede          | 0             | 0                                                  | OK     |
| Overflow horizontal não intencional                    | 0             | 0 em 8 larguras × 2 páginas                        | OK     |
| Controles cortados / sobrepostos; modais inacessíveis  | 0             | 0                                                  | OK     |
| Páginas e layouts com `"use client"`                   | 0             | 0                                                  | OK     |
| JS inicial comprimido da página pública                | ≤ 180 KB      | 134,9 KB (−0,27% vs. v0.1.0)                       | OK     |
| Contraste dos pares semânticos                         | ≥ 4,5 / ≥ 3   | 47 de 47 pares                                     | OK     |
| Galeria inacessível no servidor público                | 404           | 404 (3 variações de URL)                           | OK     |
| Identidade visual / design system                      | implementados | implementados                                      | OK     |
| Inspeção visual em navegador real                      | realizada     | realizada (ciclo abaixo)                           | OK     |

### Acessibilidade

| Requisito                                          | Resultado | Como foi verificado                                        |
| -------------------------------------------------- | --------- | ---------------------------------------------------------- |
| Texto ≥ 4,5:1, texto grande ≥ 3:1, controles ≥ 3:1 | atendido  | `palette.test.ts` (47 pares) e axe `color-contrast`        |
| Violações axe (todas as severidades)               | 0         | Página pública, 404 e galeria, desktop e mobile            |
| Interativos sem nome acessível                     | 0         | Teste E2E dedicado + axe                                   |
| Inacessíveis por teclado                           | 0         | Tab, setas, Enter, Espaço, Home/End e Escape testados      |
| Focus trap incorreto                               | 0         | Diálogo: Tab e Shift+Tab nunca saem; foco volta ao gatilho |
| Alvos ≥ 24 × 24 px                                 | 0 abaixo  | Teste E2E (exceção: links dentro de frases)                |
| Controles primários móveis ≥ 44 px                 | atendido  | Teste E2E no projeto `gallery-mobile`                      |
| Estado comunicado só por cor                       | 0         | Formas distintas por estado (teste E2E) + texto            |
| Reduced motion                                     | atendido  | Teste E2E: animações param, transições ~0                  |
| Zoom 200% / reflow                                 | atendido  | Viewports de 640 e 320 px (equivalentes a 200% e 400%)     |

Não declaramos conformidade integral com o WCAG 2.2: leitores de tela reais, Firefox e WebKit
não foram testados.

### Client Components (4)

| Arquivo                           | Justificativa                                                          |
| --------------------------------- | ---------------------------------------------------------------------- |
| `components/ui/tooltip.tsx`       | Abertura por hover/foco com atraso, Escape e posicionamento.           |
| `components/ui/dialog.tsx`        | `showModal()` e ciclo de Tab exigem JavaScript.                        |
| `components/ui/dropdown-menu.tsx` | Setas, busca por digitação, Escape, devolução de foco, posicionamento. |
| `components/ui/tabs.tsx`          | Seleção e tabindex itinerante com setas.                               |

A página pública não carrega nenhum deles. Não há barrel files nem providers globais.

### Dependências adicionadas

| Pacote                          | Versão | Motivo                                            |
| ------------------------------- | ------ | ------------------------------------------------- |
| `@radix-ui/react-tooltip`       | 1.4.1  | Comportamento acessível do Tooltip                |
| `@radix-ui/react-dropdown-menu` | 2.2.1  | Comportamento acessível do DropdownMenu           |
| `@radix-ui/react-tabs`          | 1.2.1  | Comportamento acessível das Tabs                  |
| `lucide-react`                  | 1.83.0 | Ícones de interface (SVG renderizado no servidor) |

Fontes (OFL 1.1) versionadas como arquivos, sem pacote. Justificativas em
[ARCHITECTURE.md](docs/architecture/ARCHITECTURE.md).

### Inspeção visual

Navegador real (Chromium do Playwright e o navegador do app), build de produção, larguras 390,
768, 1024 e 1440 px. Evidências em [docs/quality/evidence/v0.3.0](docs/quality/evidence/v0.3.0/).

| Defeito encontrado                                                    | Correção                                       |
| --------------------------------------------------------------------- | ---------------------------------------------- |
| Incidente resolvido exibia círculo verde ao lado de "Severidade alta" | Estado "Resolvido" separado da severidade      |
| Unidade `R$` colada ao número                                         | Espaçamento próprio para unidade prefixada     |
| Aviso "Dados demonstrativos" quebrado em duas colunas a 390 px        | Texto corrido                                  |
| Paginação mostrava só "6" no mobile                                   | "6 de 14" visível no mobile                    |
| Nome da loja quebrado no hífen dentro da tabela                       | `whitespace-nowrap`; a tabela rola na região   |
| Jornada espremida e ações em duas linhas a 768 px                     | Layout horizontal só a partir de 1024 px       |
| Ações do cabeçalho quebrando a 1024 px                                | Grupo de ações sem encolher                    |
| Menta sobre o papel na página inicial (contra a regra da paleta)      | Marcação no verde institucional                |
| Link "Pular para o conteúdo" aparecendo em capturas longas            | Padrão `sr-only` + `focus-visible:not-sr-only` |

Defeitos achados pelos testes e corrigidos: o diálogo deixava o foco sair para a interface do
navegador (ciclo de Tab adicionado); `aria-label` em `div` sem papel; nomes de landmark
repetidos; nome acessível "interna(opcional)" sem espaço.

### Rubrica visual (autoavaliação — não é aprovação)

| Critério                   | Nota       | Evidência e limitações                                                                                                                                                                                             |
| -------------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Identidade e originalidade | 17/20      | Símbolo com significado do produto; formas de estado próprias; linha de percurso e "sismógrafo". Contra: par tipográfico de catálogo público; em tamanho pequeno o símbolo pode ser lido como um "check" genérico. |
| Hierarquia e composição    | 14/15      | Composição de referência com uma ação primária e alinhamento à esquerda. Contra: a galeria é longa e densa.                                                                                                        |
| Tipografia e legibilidade  | 9/10       | Família coesa, escala definida, algarismos tabulares, mono só para código. Contra: legendas de 13 px em cinza.                                                                                                     |
| Consistência e acabamento  | 9/10       | Hex só nas primitivas (teste), geometria da marca sem divergência (teste). Contra: alguns valores de layout arbitrários.                                                                                           |
| Usabilidade                | 13/15      | Mensagens com correção, 44 px no mobile, teclado completo. Contra: abas não sincronizam com a URL; lista de abas sem barra de rolagem visível.                                                                     |
| Responsividade             | 9/10       | 8 larguras automatizadas sem overflow, corte ou sobreposição. Contra: nenhum dispositivo físico testado.                                                                                                           |
| Clareza da comunicação     | 9/10       | Resultado da jornada em frase; incidentes descritos pela consequência; dados demonstrativos marcados. Contra: explicações longas na galeria.                                                                       |
| Acessibilidade             | 4/5        | axe 0, contraste, foco e teclado testados. Contra: sem leitor de tela real, Firefox ou WebKit.                                                                                                                     |
| Microinterações            | 4/5        | Contidas e com propósito (entrada de diálogo e menu, switch). Contra: sem transição de saída.                                                                                                                      |
| **Total**                  | **88/100** | Abaixo da meta de 90.                                                                                                                                                                                              |

### Pendências e limitações

- **Meta visual de 90/100 não atingida na autoavaliação.** Caminhos concretos: transição de saída
  em diálogo e menu, abas sincronizadas com a URL, indicador de rolagem na lista de abas e revisão
  com leitor de tela.
- CI no Linux (Ubuntu 24.04), commit `3e8429d`: qualidade e infraestrutura aprovadas. Vitest
  156 de 156 (o teste de `SIGTERM` executou e passou); E2E 103 aprovados e 1 ignorado
  (o mesmo teste justificado, só para mobile); `pnpm audit` sem vulnerabilidades. Os dois
  servidores de produção do E2E funcionaram no Linux.
- Leitores de tela reais, Firefox e WebKit não testados.
- O Lighthouse da galeria registra SEO 63 por causa do `noindex` intencional.
- `pnpm lint` passou de 14,6 s para 62,4 s com o volume de TSX analisado com tipos.
- As pendências da v0.1.0 continuam válidas (histórico abaixo).

---

---

## Histórico — v0.1.0 (Etapa 01, PASS)

Todos os critérios do gate foram verificados com evidência real: localmente no Windows (serviços
nativos, inclusive após reinício) e na CI em Linux (infraestrutura de referência em containers).
Não há defeito conhecido em aberto. A etapa está pronta para revisão independente; a Etapa 02 não
foi iniciada.

### Escopo da etapa

Estabelecer a fundação técnica: monorepo, aplicação web e worker mínimos, configuração tipada,
segurança inicial, infraestrutura local, testes, CI, governança de qualidade e baseline.
Fora do escopo: identidade visual, landing page, autenticação, domínio, scanner, monitoramento.

### Alteração de requisito (2026-12-01)

O desenvolvimento local **não depende de Docker**. PostgreSQL nativo é a opção principal;
Prisma Postgres Local (PGlite) é alternativa opcional para desenvolvimento e testes isolados;
Memurai ou Redis via WSL para Redis. O Docker Compose permanece para CI, implantação e outros
desenvolvedores. Testes de integração usam serviços reais e benchmarks usam PostgreSQL real.
Nenhum critério de qualidade foi reduzido.

### Infraestrutura instalada nesta máquina (2026-12-02)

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

### O que foi efetivamente testado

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

### Métricas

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

### Critérios do gate da Etapa 01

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

### Regressões

Nenhuma regressão identificada nesta rodada: `pnpm check` passou com os mesmos totais de testes e
nenhum arquivo de frontend foi alterado. A única regressão da etapa (+2,67% de JavaScript inicial,
aceita) está registrada na baseline.

### Defeitos

Em aberto: nenhum conhecido. Corrigidos durante a etapa:

- **Health check do Redis no `compose.yaml`** (achado pela CI): usava `grep --quiet`, que o
  BusyBox do Alpine não aceita. Trocado por comparação em shell POSIX e confirmado pela execução seguinte da CI.
- **Página 404 inconsistente** (achada na inspeção visual): corrigida e coberta por testes E2E.
- **Vulnerabilidade alta em dependência transitiva** (GHSA-7589-6fvf-x4pw): tratada com override.

### Pendências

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
