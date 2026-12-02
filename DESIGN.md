# DESIGN.md — VendaGuard

Referência de identidade visual e design system (v0.3.0, Etapas 02 e 03). A galeria interna
`/design-system` mostra tudo o que está descrito aqui; abra-a com `pnpm dev`.

## 1. Direção: Commerce Observatory

O VendaGuard observa a jornada de compra de uma loja como um observatório observa o céu: de
forma contínua, precisa e calma. A interface transmite **proteção de receita, precisão
operacional, confiança e clareza**, sem estética militar, bancária, futurista ou de "IA".

### Direções exploradas (Etapa 02)

| Direção                     | Ideia                                                      | Decisão                                                                                                                                                         |
| --------------------------- | ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **A. Ponto de verificação** | Traço em V que desce, toca o fundo e sobe até um ponto.    | **Escolhida.** Lê como V, como "conferido" e como percurso com estação final. Funciona em 16 px, em uma cor e no favicon. Origina a linguagem de monitoramento. |
| B. Lente                    | Disco com recorte em V e ponto (olho/lente de observação). | Descartada: massa pesada, lembra um escudo ou um personagem; perde leitura em 16 px.                                                                            |
| C. Perímetro                | V entre colchetes.                                         | Descartada: soa como ferramenta de código; colchetes são um clichê de produtos técnicos.                                                                        |

## 2. Marca

- **Símbolo:** traço de 3,4/32 com terminais arredondados + ponto de raio 3,9/32. O ponto é o
  "estado vivo": na versão principal, verde operacional; na reversa, menta.
- **Wordmark:** "VendaGuard" em Funnel Display 600, espaçamento −0,02 em, convertido em contornos
  (sem dependência de fonte). Sem destaque de cor em parte da palavra.
- **Assinatura:** símbolo + wordmark, proporção 185 × 24. Área de proteção = altura do ponto.
  Mínimo: 16 px de altura (assinatura) e 16 px (símbolo).
- **Arquivos:** `docs/brand/` (principal, reversa, monocromáticas para fundo claro e escuro,
  símbolo, wordmark) e `apps/web/src/app/icon.svg` (favicon). Componentes React:
  `components/brand/logo.tsx`. Geometria única em `components/brand/brand-paths.ts`;
  `brand.test.ts` impede divergência entre arquivos e componentes.

## 3. Cor

Hexadecimais existem **somente** nas primitivas (`--vg-*`) de `app/globals.css`, espelhadas em
`src/design/palette.ts`. Componentes usam nomes semânticos. A paleta padrão do Tailwind foi
removida: `bg-slate-100` simplesmente não existe.

| Papel      | Token (utilitário)             | Valor                             | Uso                                         |
| ---------- | ------------------------------ | --------------------------------- | ------------------------------------------- |
| Fundo      | `canvas`                       | `#F7F8F4`                         | Fundo da aplicação                          |
| Superfície | `surface` / `sunken` / `hover` | `#FFFFFF` / `#EEF1EB` / `#E3E8E2` | Cartões e campos / áreas rebaixadas / hover |
| Texto      | `ink` / `ink-muted`            | `#202725` / `#56615C`             | Principal / secundário                      |
| Bordas     | `line` / `line-strong`         | `#D8DFDA` / `#7F8A85`             | Estrutural / controles (≥ 3:1)              |
| Ação       | `action` / `action-hover`      | `#173E37` / `#0F2D27`             | Botão primário, controle marcado, foco      |
| Destaque   | `accent` / `accent-soft`       | `#B6EDC8` / `#E2F5E8`             | Menta sobre o verde; item ativo             |
| Inverso    | `inverse` / `ink-inverse`      | `#173E37` / `#F7F8F4`             | Faixas de marca                             |

**Estados** — cada um com tinta (texto ≥ 4,5:1), marca (indicador ≥ 3:1) e fundo suave:

| Estado                | Prefixo        | Tinta     | Marca     | Fundo     |
| --------------------- | -------------- | --------- | --------- | --------- |
| Sucesso / operacional | `success`      | `#1B6544` | `#2C8A5C` | `#E3F2E8` |
| Alerta / degradação   | `warning`      | `#7A4B00` | `#A86A00` | `#FAEFD7` |
| Erro / falha          | `danger`       | `#A11F2A` | `#C42F3A` | `#FBE7E6` |
| Inconclusivo          | `inconclusive` | `#45507A` | `#67719A` | `#EBEDF5` |

**Dados:** `chart-1` a `chart-5` (verde, petróleo, ocre, ameixa, cinza), todos ≥ 3:1 sobre a
superfície. Estados de monitoramento usam as cores de estado, nunca as séries.

**Tema escuro:** não implementado. Para criá-lo, redefina apenas os tokens `--color-*` e
`--shadow-*` sob um seletor (`:root[data-theme='dark']`); nenhum componente precisa mudar.

## 4. Tipografia

| Família        | Papel                                                               | Arquivo                                     |
| -------------- | ------------------------------------------------------------------- | ------------------------------------------- |
| Funnel Display | Títulos (h1–h3), números de métricas, wordmark (`font-display`)     | variável 300–800, latino, 17 KB             |
| Funnel Sans    | Interface e texto (`font-sans`, padrão do `body`)                   | variável 300–800, latino, 17 KB             |
| Red Hat Mono   | **Somente código**: URLs, IDs de incidente, seletores (`font-mono`) | variável 300–700, latino, não pré-carregada |

Todas SIL OFL 1.1 (licenças em `apps/web/src/fonts/`), servidas pela própria aplicação via
`next/font/local`. Escala (tamanho/entrelinha, px): `xs` 12/16 · `sm` 13/20 · `base` 15/24 ·
`md` 17/26 · `lg` 20/28 · `xl` 24/30 · `2xl` 30/36 · `3xl` 38/42 · `4xl` 48/50 · `5xl` 64/64.
Títulos ≥ `xl` usam `tracking-tight`. Números em tabelas e métricas: `tabular-nums`.

## 5. Tokens não cromáticos

| Grupo     | Tokens                                                                                                                               |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Espaço    | Grade de 4 px (`--spacing`). Passos usuais: 1, 2, 3, 4, 6, 8, 12, 16, 24.                                                            |
| Raio      | `rounded-xs` 3 px (checkbox, badge) · `sm` 5 px (botões, campos) · `md` 8 px (superfícies) · `lg` 12 px (diálogo) · `full` (switch). |
| Elevação  | `shadow-raised` (repouso) · `shadow-edge` (aresta das ações sólidas) · `shadow-overlay` (menus, diálogos).                           |
| Movimento | `--duration-instant` 80 · `fast` 140 · `base` 200 · `slow` 320 ms; `ease-standard`, `ease-enter`, `ease-exit`.                       |
| Camadas   | `--z-sticky` 10 · `--z-dropdown` 40 · `--z-modal` 60 · `--z-tooltip` 70.                                                             |
| Foco      | Contorno de 2 px `--color-focus`, deslocado 2 px; em superfícies `inverse`, menta.                                                   |

## 6. Linguagem de monitoramento

- **Formas de estado** (`StatusGlyph`): círculo = operacional · triângulo = degradação ·
  losango = falha · anel vazado = inconclusivo · traço = não verificado. Forma + cor + texto,
  sempre os três.
- **Linha de percurso** (`MonitoringJourney`): cada etapa é uma estação; traço sólido até onde a
  verificação chegou, tracejado no trecho não alcançado; halo na etapa decisiva.
- **Sismógrafo** (`AvailabilityStrip`): a altura da marca cresce com a gravidade.
- **Consequência antes da técnica** (`IncidentSummary`): severidade, etapa afetada e o que
  acontece com as vendas, em linguagem do lojista.

## 7. Componentes

Todos em `apps/web/src/components/`. Importe cada arquivo diretamente (não há barrel: um
`index.ts` misturaria Client e Server Components e ampliaria a fronteira client).

| Componente                                                           | Arquivo                                  | Tipo   | Notas                                                                                |
| -------------------------------------------------------------------- | ---------------------------------------- | ------ | ------------------------------------------------------------------------------------ |
| Button                                                               | `ui/button.tsx`                          | Server | `primary`, `secondary`, `ghost`, `danger`; `sm`/`md`/`lg`; `loading` + `loadingText` |
| IconButton                                                           | `ui/icon-button.tsx`                     | Server | `label` obrigatório                                                                  |
| Field, Label, Input, Textarea, Select                                | `ui/field.tsx`                           | Server | `Field` liga rótulo, dica e erro; `optional`                                         |
| Checkbox, RadioGroup, Switch                                         | `ui/choice.tsx`                          | Server | Nativos; linha inteira clicável                                                      |
| Badge                                                                | `ui/badge.tsx`                           | Server | Tons de estado + `accent`; nunca decorativa                                          |
| StatusIndicator, StatusGlyph                                         | `ui/status-indicator.tsx`                | Server | Vocabulário em `ui/status.ts`                                                        |
| Alert                                                                | `ui/alert.tsx`                           | Server | `live` só para mensagens que surgem após ação                                        |
| Surface                                                              | `ui/surface.tsx`                         | Server | `raised`, `sunken`, `inverse`; não aninhar `raised`                                  |
| Separator, Skeleton, Spinner                                         | `ui/*.tsx`                               | Server | Skeleton é decorativo; o contêiner usa `aria-busy`                                   |
| EmptyState, ErrorState                                               | `ui/feedback-state.tsx`                  | Server | Vazio convida à ação; erro diz como resolver                                         |
| Accordion                                                            | `ui/accordion.tsx`                       | Server | `<details>`; `exclusiveName` para um aberto por vez                                  |
| Table (+ Head, Body, Row, HeaderCell, Cell)                          | `ui/table.tsx`                           | Server | Região rolável focável; `numeric`                                                    |
| Breadcrumb, Pagination                                               | `ui/breadcrumb.tsx`, `ui/pagination.tsx` | Server | Página atual com `aria-current`; estado na URL                                       |
| **Tooltip**                                                          | `ui/tooltip.tsx`                         | Client | Radix; provider local                                                                |
| **Dialog**                                                           | `ui/dialog.tsx`                          | Client | `<dialog>` nativo + ciclo de Tab                                                     |
| **DropdownMenu**                                                     | `ui/dropdown-menu.tsx`                   | Client | Radix; itens são links (`href`) ou ações                                             |
| **Tabs**                                                             | `ui/tabs.tsx`                            | Client | Radix; painéis renderizados no servidor                                              |
| MonitoringJourney, AvailabilityStrip, IncidentSummary, MetricDisplay | `monitoring/*.tsx`                       | Server | Apresentacionais; resumos textuais em `monitoring/summaries.ts`                      |

### Exemplos

```tsx
<Field id="url" label="Endereço da loja" hint="Inclua https://." error={erro}>
  {(control) => <Input {...control} type="url" name="url" autoComplete="url" />}
</Field>

<Button loading={salvando} loadingText="Salvando…">Salvar alterações</Button>

<Dialog
  triggerLabel="Pausar monitoramento"
  title="Pausar o monitoramento?"
  footer={
    <>
      <Button type="submit" value="cancelar" variant="secondary" autoFocus>Continuar monitorando</Button>
      <Button type="submit" value="pausar">Pausar monitoramento</Button>
    </>
  }
/>

<MonitoringJourney title="Compra com Pix" steps={etapas} checkedAt={iso} />
```

## 8. Regras de composição

1. **Alinhamento à esquerda.** Títulos, texto e ações começam na mesma margem. Centralizar só
   em estados vazios de página inteira.
2. **Uma ação primária por área.** As demais são `secondary` ou `ghost`; destrutivas por último.
3. **Hierarquia por tipografia, não por caixas.** Separe com espaço e `Separator`; não aninhe
   superfícies elevadas.
4. **Raio proporcional ao elemento** (tabela de tokens). Nada de pílulas em botões.
5. **Largura de leitura** até ~70 caracteres (`max-w-2xl`/`max-w-prose`).
6. **Contêiner de página:** `mx-auto max-w-7xl px-5 sm:px-8`.
7. **Textos** em português, voz ativa, rótulos que dizem o que acontece ("Salvar destinatários",
   não "Enviar"); reticências `…` em carregamentos; erros dizem o que fazer.

## 9. Interação e movimento

- Movimento só responde a uma ação e mostra o que mudou (abrir, expandir, trocar estado).
- Somente `transform`/`opacity`/cores com propriedades listadas; nunca `transition: all`.
- `prefers-reduced-motion`: durações caem a ~0 e animações contínuas param (regra global).
- Hover aumenta contraste; foco sempre visível com `:focus-visible`.
- Alvos: mínimo 24 × 24 px; controles primários com 44 px de altura em telas pequenas.

## 10. Acessibilidade (restrições permanentes)

- Texto ≥ 4,5:1; texto grande ≥ 3:1; indicadores, bordas de controle e foco ≥ 3:1. Os pares estão
  em `palette.ts` e o build reprova se algum cair abaixo do mínimo.
- Estado nunca só por cor: forma + texto.
- Todo controle tem nome acessível; ícones decorativos com `aria-hidden`.
- Diálogos prendem o foco, fecham com Escape e devolvem o foco ao gatilho.
- Tabelas largas rolam dentro de uma região focável e nomeada.
- A aprovação no axe **não** equivale a conformidade WCAG integral; revisões manuais seguem
  necessárias (leitores de tela reais não foram testados nesta etapa).

## 11. Política contra IA slop

Proibido: gradientes decorativos; glassmorphism; ícone dentro de quadrado colorido; cartões
aninhados sem motivo; raios exagerados; sombras pesadas; espaçamento fora da grade;
microinterações gratuitas; aparência padrão de shadcn/ui; rótulos em CAIXA ALTA acima de títulos;
destaque de uma palavra no título; números de seção (01/02) em conteúdo que não é sequência;
gráficos sem significado; badges decorativas; monoespaçada para rótulos que não são código.

## 12. Galeria interna

`/design-system` (Server Component dinâmico). Regra de acesso em
`apps/web/src/env/design-gallery-policy.ts`: servida somente se a URL da aplicação for de
loopback **e** (`next dev` **ou** `DESIGN_GALLERY=enabled`). Em qualquer outro caso, 404 e
`noindex`. Comprovado por testes unitários e E2E contra o build de produção.
