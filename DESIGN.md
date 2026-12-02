# DESIGN.md — VendaGuard

Referência oficial de identidade visual e design system (v0.3.1, **aprovada pelo proprietário em
2026-12-02** por inspeção direta no navegador). A galeria interna `/design-system` mostra tudo o
que está descrito aqui, uma seção por rota; abra-a com `pnpm dev`. Evidências,
auditoria e comparações com a versão anterior: [docs/quality/evidence/v0.3.1](docs/quality/evidence/v0.3.1/).

## 1. Direção: Fluxo protegido

**A venda é um fluxo de luz que atravessa a jornada de compra; o VendaGuard é o instrumento que
vigia esse fluxo.** Onde a jornada quebra, a luz para. A interface transmite proteção de receita,
precisão e tranquilidade operacional com a sofisticação de um produto financeiro global.

A referência visual dominante é a linguagem da Stripe, traduzida para uma marca própria — nenhum
logotipo, ativo, texto ou cor exata dela é reutilizado. O que foi incorporado:

| Princípio observado na Stripe                                       | Como vive no VendaGuard                                                                                                                          |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Fundos claros e frios; tinta azul-marinho profunda                  | Névoa `#F5F7FB`, superfície branca, tinta azul-noite `#0B1533`, ardósia `#5A6687` no texto secundário                                            |
| Títulos com presença, em duas tonalidades                           | Título em tinta + continuação em ardósia na mesma frase (seções da galeria, abertura)                                                            |
| Faixas de gradiente inclinadas como pano de fundo composicional     | Faixa aurora (ciano → azul → índigo → violeta → orquídea), sob uma malha de pontos (as verificações) e com bordas que se dissolvem, sempre atrás |
| Fragmentos de produto flutuando sobre o gradiente, com profundidade | Ilustração da jornada protegida na abertura; a composição de referência como janela de produto sobre a faixa                                     |
| Painéis escuros com grade fina, brilho radial e sinais (Radar)      | Visor noturno (`bg-observatory`) onde vive o estado da jornada                                                                                   |
| Um único acento saturado para ações                                 | Ação primária em azul-noite com brilho índigo por baixo (afasta o botão do roxo da referência); índigo `#4C3CF2` para links, foco e seleção      |
| Visualizações finas com gradiente                                   | Trecho percorrido da jornada em gradiente contínuo; minisséries das métricas; barras do sismógrafo                                               |
| Sombras longas, frias e em camadas                                  | `shadow-raised`, `shadow-floating`, `shadow-overlay`, todas tingidas de azul-noite                                                               |

**Regra que é nossa:** as cores de estado (verde, âmbar, rosa-vermelho, aço) ficam **fora** do
gradiente de marca. A marca nunca é confundida com o resultado de uma verificação — testado em
`palette.test.ts`.

A direção anterior (Commerce Observatory, verde institucional, v0.3.0) está registrada na
auditoria da v0.3.1 e no histórico do Git.

## 2. Marca

- **Símbolo:** o traço de uma jornada que desce, toca o fundo e se recupera até um ponto (a
  verificação que confirma a venda), recortado em branco num **ladrilho 32 × 32 com o gradiente
  aurora** (cantos de 8/32). O traço ocupa 72% do ladrilho; espessura equivalente a 3,2/32.
- **Wordmark:** "VendaGuard" em Funnel Display 600 convertido em contornos (sem dependência de
  fonte), azul-noite sobre claro e gelo `#F4F6FF` sobre escuro.
- **Versões:** principal (ladrilho aurora + wordmark azul-noite), reversa (mesmo ladrilho +
  wordmark claro), monocromáticas (traço recortado de um ladrilho de uma cor só).
- **Área de proteção:** um quarto do ladrilho em todos os lados. **Mínimo:** 16 px.
- **Arquivos:** `docs/brand/` e `apps/web/src/app/icon.svg`. Geometria única em
  `components/brand/brand-paths.ts`; `brand.test.ts` impede divergência de geometria e das paradas
  do gradiente entre arquivos, favicon e componentes.

## 3. Cor

Hexadecimais existem **somente** nas primitivas (`--vg-*`) de `app/globals.css`, espelhadas em
`src/design/palette.ts`. Componentes usam nomes semânticos.

| Papel      | Token                          | Valor                             | Uso                                         |
| ---------- | ------------------------------ | --------------------------------- | ------------------------------------------- |
| Fundo      | `canvas`                       | `#F5F7FB`                         | Névoa fria da aplicação                     |
| Superfície | `surface` / `sunken` / `hover` | `#FFFFFF` / `#EDF1F7` / `#E3E8F1` | Cartões e campos / poços de leitura / hover |
| Texto      | `ink` / `ink-muted`            | `#0B1533` / `#5A6687`             | Azul-noite / ardósia                        |
| Bordas     | `line` / `line-strong`         | `#D9DFEA` / `#7D88A6`             | Estrutural / controles (≥ 3:1)              |
| Ação       | `action` / `action-hover`      | `#0B1533` / `#131F45`             | Botão primário, controle marcado            |
| Índigo     | `ink-link` / `focus`           | `#4C3CF2`                         | Links, foco, brilho da ação primária        |
| Destaque   | `accent` / `accent-soft`       | `#A99DFF` / `#ECEAFF`             | Índigo no escuro / item selecionado         |
| Inverso    | `inverse` / `ink-inverse`      | `#0B1533` / `#F4F6FF`             | Visor noturno, tooltips                     |

**Aurora** (somente gradientes e ilustrações): ciano `#22C3EE`, azul `#4D7CFF`, índigo `#6A4CF5`,
violeta `#B15CF0`, orquídea `#EC7BC8`.

**Estados** — tinta (texto ≥ 4,5:1), marca (indicador ≥ 3:1) e fundo suave:

| Estado                | Prefixo        | Tinta     | Marca     | Fundo     | No visor (tinta e marca / fundo) |
| --------------------- | -------------- | --------- | --------- | --------- | -------------------------------- |
| Sucesso / operacional | `success`      | `#067A55` | `#0E9A6A` | `#E3F7EF` | `#4DDBA3` / `#163545`            |
| Alerta / degradação   | `warning`      | `#8A4B00` | `#C27800` | `#FFF3DC` | `#FFC35A` / `#323139`            |
| Erro / falha          | `danger`       | `#C0193F` | `#E11D48` | `#FFE8EE` | `#FF7D96` / `#322643`            |
| Inconclusivo          | `inconclusive` | `#4B5880` | `#7682A8` | `#EEF0F8` | `#B9C1E6` / `#273050`            |

**Contexto inverso:** dentro de `[data-surface='inverse']`, os mesmos tokens apontam para as
variantes claras (tabela acima e `inverseSemanticColors`). Um componente funciona sobre a névoa e
no visor sem saber onde está. 30 pares de contraste do contexto inverso são verificados nos
testes, além dos 47 do tema claro.

**Dados:** `chart-1` a `chart-5` (índigo, ciano escuro, violeta, orquídea, ardósia), todos
≥ 3:1. Estados usam as cores de estado, nunca as séries.

## 4. Gradientes, superfícies e profundidade

Gradiente só entra com propósito composicional ou informativo:

| Utilitário       | Propósito                                                                                     |
| ---------------- | --------------------------------------------------------------------------------------------- |
| `aurora-ribbon`  | Faixa de composição atrás de produto ou texto (no máximo uma por vista), sempre `aria-hidden` |
| `bg-aurora`      | Ladrilho da marca e amostras                                                                  |
| `bg-flow` / `-y` | O trecho que a verificação percorreu; contínuo entre estações (a luz para na falha)           |
| `bg-observatory` | Visor noturno: azul-noite, brilho índigo e ciano, grade de 24 px                              |

Camadas, do fundo para a frente: névoa → faixa aurora → superfície branca (`shadow-raised`) →
janela de produto ou cartão flutuante (`shadow-floating`) → sobreposições (`shadow-overlay`).
Superfícies se separam por tom e sombra, não por bordas cinzas: cartões usam `ring-1 ring-line/70`
quase invisível; bordas sólidas ficam para controles.

## 5. Tipografia

| Família        | Papel                                                    | Arquivo                                     |
| -------------- | -------------------------------------------------------- | ------------------------------------------- |
| Funnel Display | Títulos, números de métricas, wordmark (`font-display`)  | variável 300–800, latino, 17 KB             |
| Funnel Sans    | Interface e texto (`font-sans`)                          | variável 300–800, latino, 17 KB             |
| Red Hat Mono   | **Somente código**: URLs, IDs de incidente (`font-mono`) | variável 300–700, latino, não pré-carregada |

As famílias foram mantidas (avaliadas na auditoria): a presença vem da escala, do peso médio em
corpos grandes, do espaçamento negativo e da cor azul-noite — não de trocar de família, o que
exigiria baixar e versionar novas fontes sem ganho visual demonstrado.

Escala (tamanho/entrelinha/espaçamento): `xs` 12/16/+0,01em · `sm` 14/20/+0,003em · `base` 15/24 ·
`md` 17/26 · `lg` 20/28/−0,01em · `xl` 24/30/−0,015em · `2xl` 30/36/−0,02em · `3xl` 38/42/−0,028em
· `4xl` 48/50/−0,034em · `5xl` 64/66/−0,04em. O espaçamento faz parte do token; nenhum componente
define tracking. Títulos ≥ `2xl` em peso 500; títulos de cartão em 600. Números: `tabular-nums`.

**Título em duas tonalidades:** `Título. Continuação curta.` — só o título é heading; a
continuação é um parágrafo inline em `ink-muted`. Use em aberturas e seções, nunca em cartões.

## 6. Tokens não cromáticos

| Grupo     | Tokens                                                                                                                                                 |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Espaço    | Grade de 4 px. Passos usuais: 1, 2, 3, 4, 6, 8, 12, 16, 24.                                                                                            |
| Raio      | `xs` 4 · `sm` 6 (botões, campos) · `md` 10 (alertas, menus) · `lg` 14 (cartões, diálogos, visor) · `xl` 20 (janelas de produto) · `full`.              |
| Elevação  | `shadow-control` · `shadow-raised` · `shadow-floating` · `shadow-overlay` · `shadow-action` (ação primária) · `shadow-focus` (halo de campo).          |
| Movimento | `--duration-instant` 80 · `fast` 140 · `base` 200 · `slow` 320 ms; `ease-standard/enter/exit`; `animate-pop-in`, `animate-pop-out`, `animate-fade-in`. |
| Camadas   | `--z-sticky` 10 · `--z-dropdown` 40 · `--z-modal` 60 · `--z-tooltip` 70.                                                                               |
| Foco      | Contorno de 2 px índigo, deslocado 2 px; no escuro, índigo claro. Campos somam o halo `shadow-focus`.                                                  |

## 7. Linguagem de monitoramento

- **Formas de estado** (`StatusGlyph`): círculo = operacional · triângulo = degradação · losango =
  falha · anel = inconclusivo · traço = não verificado. Forma + cor + texto, sempre os três.
- **Jornada** (`MonitoringJourney`): estações sobre uma linha; o trecho percorrido brilha no
  gradiente de fluxo, contínuo entre estações; depois da estação decisiva, tracejado ("Não
  alcançada"). A estação decisiva é maior, tem halo e traz o motivo logo abaixo. Duração de cada
  etapa em linha própria. Vive sobre a névoa ou no visor noturno.
- **Sismógrafo** (`AvailabilityStrip`): altura cresce com a gravidade; inconclusiva vazada e
  hachurada (fora da disponibilidade); sequências de falha ganham um bloco de fundo; graduações de
  virada de dia; rótulos compactos que somem em contêineres estreitos.
- **Incidente** (`IncidentSummary`): severidade (histórica) por forma e cor; estado (atual) por
  rótulo com contorno; consequência sempre **potencial** — o incidente vem de verificações
  sintéticas, não de compras reais; evidência e duração.
- **Métrica** (`MetricDisplay`): número em Funnel Display, unidade menor na mesma linha de base,
  contexto, variação com seta e frase e, opcionalmente, minissérie com o gradiente de fluxo
  (decorativa; o texto diz tudo). Só métricas que o monitoramento mede.

## 8. Componentes

Todos em `apps/web/src/components/`. Importe cada arquivo diretamente (sem barrel).

| Componente                                                           | Arquivo                               | Tipo   | Notas                                                                                         |
| -------------------------------------------------------------------- | ------------------------------------- | ------ | --------------------------------------------------------------------------------------------- |
| Button, IconButton                                                   | `ui/button.tsx`, `ui/icon-button.tsx` | Server | `primary` com `shadow-action`; `secondary` claro; `loading` + `loadingText`                   |
| Field, Label, Input, Textarea, Select                                | `ui/field.tsx`                        | Server | Borda ≥ 3:1; foco com contorno + halo                                                         |
| Checkbox, RadioGroup, Switch                                         | `ui/choice.tsx`                       | Server | Nativos; linha inteira clicável                                                               |
| Badge, StatusIndicator, Alert, Surface, Separator, Skeleton, Spinner | `ui/*.tsx`                            | Server | Tons de estado; `Surface` `raised`/`sunken`/`inverse`                                         |
| EmptyState, ErrorState, Accordion, Table, Breadcrumb, Pagination     | `ui/*.tsx`                            | Server | Estado na URL na paginação; tabela rola na própria região                                     |
| **Tooltip**                                                          | `ui/tooltip.tsx`                      | Client | Radix; entrada animada, saída imediata (reabertura rápida segura)                             |
| **Dialog**                                                           | `ui/dialog.tsx`                       | Client | `<dialog>` nativo; saída animada que mantém o diálogo modal e inerte ao clique até fechar     |
| **DropdownMenu**                                                     | `ui/dropdown-menu.tsx`                | Client | Radix; entrada e saída animadas; itens fechando não recebem clique                            |
| **Tabs**                                                             | `ui/tabs.tsx`                         | Client | Local ou `urlParam` (URL, Voltar/Avançar, valores inválidos); indicador de abas fora da vista |
| MonitoringJourney, AvailabilityStrip, IncidentSummary, MetricDisplay | `monitoring/*.tsx`                    | Server | Regras de apresentação puras e testadas em `summaries.ts`, `format.ts`, `sparkline.ts`        |

```tsx
<Tabs label="Incidentes do monitor" urlParam="incidentes" items={…} />   // ?incidentes=resolvidos
<div data-surface="inverse" className="bg-observatory …"><MonitoringJourney … /></div>
<MetricDisplay label="Disponibilidade" value={0.9786} format="percent" series={serie} />
```

## 9. Regras de composição

1. **Editorial e assimétrica.** Texto à esquerda sobre branco ou névoa; produto, ilustração e
   faixa aurora à direita ou atrás. Centralizar só em estados vazios de página inteira.
2. **Uma faixa aurora por vista**, nunca atrás de texto que precise ser lido.
3. **Profundidade por camadas, não por caixas.** Não aninhe superfícies elevadas; subdivida com
   poços (`sunken`) e divisórias de 1 px.
4. **Uma ação primária por área**; as demais secundárias ou links com seta.
5. **O estado mais importante vive no visor noturno**; o restante, nas superfícies claras.
6. **Largura de leitura** até ~70 caracteres. **Contêiner:** `mx-auto max-w-7xl px-5 sm:px-8`.
7. **Textos** em português, voz ativa, rótulos que dizem o que acontece; erros dizem o que fazer;
   consequências de verificações sintéticas são sempre potenciais.

## 10. Interação e movimento

- Movimento responde a uma ação e mostra o que mudou. Entradas de 140–200 ms; saídas de 80–140 ms.
- Só `transform`/`opacity`/cores e sombras listadas; nunca `transition: all`.
- Saídas não criam corridas: o diálogo fecha só depois das transições e ignora pedidos repetidos;
  o menu fechando não recebe clique; o tooltip não anima a saída (reabertura rápida segura).
- `prefers-reduced-motion`: durações caem a ~0 e animações contínuas param.
- Alvos: mínimo 24 × 24 px; controles primários com 44 px de altura em telas pequenas.

## 11. Acessibilidade (restrições permanentes)

- Texto ≥ 4,5:1; texto grande ≥ 3:1; indicadores, bordas de controle e foco ≥ 3:1 — nos dois
  contextos (claro e inverso). O build reprova se algum par cair abaixo do mínimo.
- Estado nunca só por cor: forma + texto. Gradientes e ilustrações são decorativos e ocultos de
  tecnologias assistivas; o mesmo conteúdo existe em texto.
- Todo controle tem nome acessível; diálogos prendem o foco, fecham com Escape e devolvem o foco.
- A aprovação no axe não equivale a conformidade WCAG integral; leitor de tela real ainda não foi
  testado (ver IMPLEMENTATION_STATUS.md).

## 12. Política contra IA slop (reinterpretada na v0.3.1)

Gradientes **com propósito** (faixa de composição, marca, fluxo percorrido, minisséries) são parte
da identidade. Continuam proibidos: gradientes genéricos ou decorativos sem função; glassmorphism;
ícone dentro de quadrado colorido (exceto o ladrilho da marca); cartões aninhados sem motivo;
sombras pesadas e cinzas; aparência padrão de shadcn/ui; rótulos em CAIXA ALTA acima de títulos;
destaque de uma palavra no título (a continuação em duas tonalidades é uma frase inteira);
números de seção em conteúdo que não é sequência; gráficos sem significado; badges decorativas;
monoespaçada para rótulos que não são código.

## 13. Galeria interna

Uma rota por seção, todas Server Components dinâmicos: `/design-system` (visão geral e índice),
`/identidade`, `/fundamentos`, `/componentes`, `/monitoramento`, `/composicao` e
`/textos-longos` (sob `/design-system`). A navegação lateral marca a seção atual com
`aria-current="page"` e um traço de fluxo. Cada rota carrega só os Client Components que usa.

Regra de acesso em `apps/web/src/env/design-gallery-policy.ts`, aplicada por
`_gallery/access.ts` no layout de `/design-system` (cobre qualquer rota futura) e em cada página:
servida somente se a URL da aplicação for de loopback **e** (`next dev` **ou**
`DESIGN_GALLERY=enabled`). Em qualquer outro caso, 404 e `noindex`. Comprovado por testes
unitários e E2E contra o build de produção, rota a rota.
