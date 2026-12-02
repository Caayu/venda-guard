import {
  auroraStops,
  contrastPairs,
  contrastRatio,
  inverseContrastPairs,
  primitives,
  resolveSemantic,
  type ColorContext,
  semanticColors,
  type SemanticColor,
} from '@/design/palette'

import { GallerySection, Specimen, SubSection } from './primitives'

const ratioFormatter = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

const institutional: { token: SemanticColor; name: string; role: string }[] = [
  { token: 'inverse', name: 'Azul-noite', role: 'Tinta, ação primária e visor de estado' },
  { token: 'ink-link', name: 'Índigo', role: 'Links, foco e brilho da ação' },
  { token: 'canvas', name: 'Névoa', role: 'Fundo frio da aplicação' },
  { token: 'surface', name: 'Superfície', role: 'Cartões, campos, menus' },
  { token: 'accent-soft', name: 'Índigo suave', role: 'Item selecionado, seleção' },
  { token: 'line', name: 'Linha', role: 'Divisórias estruturais' },
]

const semanticGroups: {
  name: string
  prefix: 'success' | 'warning' | 'danger' | 'inconclusive'
}[] = [
  { name: 'Sucesso / operacional', prefix: 'success' },
  { name: 'Alerta / degradação', prefix: 'warning' },
  { name: 'Erro / falha', prefix: 'danger' },
  { name: 'Inconclusivo', prefix: 'inconclusive' },
]

const chartTokens: SemanticColor[] = ['chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5']

const typeScale = [
  {
    token: 'text-5xl',
    size: '64/64',
    sample: 'Vendas em observação',
    className: 'font-display text-5xl font-medium',
  },
  {
    token: 'text-4xl',
    size: '48/50',
    sample: 'Checkout verificado',
    className: 'font-display text-4xl font-medium',
  },
  {
    token: 'text-3xl',
    size: '38/42',
    sample: 'Título de página',
    className: 'font-display text-3xl font-medium',
  },
  {
    token: 'text-2xl',
    size: '30/36',
    sample: 'Número de destaque 99,82',
    className: 'font-display text-2xl font-medium tabular-nums',
  },
  {
    token: 'text-xl',
    size: '24/30',
    sample: 'Título de seção',
    className: 'font-display text-xl font-semibold',
  },
  {
    token: 'text-lg',
    size: '20/28',
    sample: 'Título de cartão ou diálogo',
    className: 'font-display text-lg font-semibold',
  },
  {
    token: 'text-md',
    size: '17/26',
    sample: 'Texto introdutório e de leitura contínua.',
    className: 'text-md',
  },
  {
    token: 'text-base',
    size: '15/24',
    sample: 'Texto da interface: rótulos, campos, tabelas e mensagens.',
    className: 'text-base',
  },
  {
    token: 'text-sm',
    size: '14/20',
    sample: 'Texto secundário, dicas e metadados.',
    className: 'text-sm',
  },
  { token: 'text-xs', size: '12/16', sample: 'Badges e eixos de gráficos.', className: 'text-xs' },
]

const spacingSteps = [1, 2, 3, 4, 6, 8, 12, 16, 24]

const radii = [
  { token: 'rounded-xs', px: '3 px', use: 'Checkbox, badge', className: 'rounded-xs' },
  { token: 'rounded-sm', px: '5 px', use: 'Botões, campos', className: 'rounded-sm' },
  { token: 'rounded-md', px: '8 px', use: 'Superfícies, alertas', className: 'rounded-md' },
  { token: 'rounded-lg', px: '12 px', use: 'Painéis, diálogos', className: 'rounded-lg' },
]

const shadows = [
  { token: 'shadow-raised', use: 'Superfícies sobre o fundo', className: 'shadow-raised' },
  { token: 'shadow-control', use: 'Campos e botões secundários', className: 'shadow-control' },
  { token: 'shadow-edge', use: 'Aresta inferior das ações sólidas', className: 'shadow-edge' },
  { token: 'shadow-overlay', use: 'Menus, tooltips e diálogos', className: 'shadow-overlay' },
]

const motion = [
  { token: '--duration-instant', value: '80 ms', use: 'Hover de linhas de tabela' },
  { token: '--duration-fast', value: '140 ms', use: 'Cor de botões, foco, tooltips' },
  { token: '--duration-base', value: '200 ms', use: 'Diálogo, switch, acordeão' },
  { token: '--duration-slow', value: '320 ms', use: 'Reservado a transições de página' },
]

const layers = [
  { token: '--z-sticky', value: '10', use: 'Cabeçalhos fixos' },
  { token: '--z-dropdown', value: '40', use: 'Menus' },
  { token: '--z-modal', value: '60', use: 'Diálogos (camada superior nativa)' },
  { token: '--z-tooltip', value: '70', use: 'Tooltips e link de pular conteúdo' },
]

function SemanticPalette({ context }: { context: ColorContext }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {semanticGroups.map((group) => (
        <li
          key={group.prefix}
          className="overflow-hidden rounded-lg bg-surface shadow-raised ring-1 ring-line/70"
        >
          <div
            className="flex h-16 items-end gap-3 px-4 pb-3"
            style={{ backgroundColor: `var(--color-${group.prefix}-soft)` }}
          >
            <span
              aria-hidden="true"
              className="block size-4 rounded-full"
              style={{ backgroundColor: `var(--color-${group.prefix}-mark)` }}
            />
            <span className="font-medium" style={{ color: `var(--color-${group.prefix}-ink)` }}>
              {group.name}
            </span>
          </div>
          <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 px-4 py-3 text-xs text-ink-muted">
            {(['ink', 'mark', 'soft'] as const).map((role) => {
              const token = `${group.prefix}-${role}` as SemanticColor
              return (
                <div key={role} className="contents">
                  <dt>
                    <code className="font-mono">{role}</code>
                  </dt>
                  <dd>
                    <code className="font-mono uppercase">{resolveSemantic(token, context)}</code>
                  </dd>
                </div>
              )
            })}
          </dl>
        </li>
      ))}
    </ul>
  )
}

function Swatch({ token, name, role }: { token: SemanticColor; name: string; role: string }) {
  return (
    <li className="min-w-0">
      <span
        aria-hidden="true"
        className="block h-16 rounded-md border border-line"
        style={{ backgroundColor: `var(--color-${token})` }}
      />
      <p className="mt-2 font-medium text-ink">{name}</p>
      <p className="text-sm text-ink-muted">{role}</p>
      <p className="mt-0.5 text-xs text-ink-muted">
        <code className="font-mono">{token}</code>{' '}
        <code className="font-mono uppercase">{resolveSemantic(token)}</code>
      </p>
    </li>
  )
}

export function FoundationsSection() {
  return (
    <GallerySection
      id="fundamentos"
      title="Fundamentos"
      description="Cores, tipografia e tokens. Componentes usam apenas os nomes semânticos (bg-surface, text-ink-muted); valores hexadecimais existem só nas primitivas de globals.css."
    >
      <SubSection
        title="Paleta institucional"
        description="Névoa fria e azul-noite para texto e ação primária; índigo para links, foco e seleção. A cor expressiva mora no gradiente aurora, não nos controles."
      >
        <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-6">
          {institutional.map((item) => (
            <Swatch key={item.token} {...item} />
          ))}
        </ul>
      </SubSection>

      <SubSection
        title="Gradiente aurora"
        description="O fluxo da venda: ciano, azul, índigo, violeta e orquídea. Só aparece com propósito — faixas de composição, o ladrilho da marca, o trecho percorrido da jornada e as minisséries. Nunca carrega estado: verde, âmbar e rosa-vermelho ficam fora dele."
      >
        <div className="overflow-hidden rounded-lg shadow-raised ring-1 ring-line/70">
          <div aria-hidden="true" className="h-28 aurora-ribbon [mask-image:none]" />
          <ul className="grid grid-cols-2 gap-x-4 gap-y-3 bg-surface p-4 text-xs text-ink-muted sm:grid-cols-5">
            {auroraStops.map((stop) => (
              <li key={stop} className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="size-3 shrink-0 rounded-full"
                  style={{ backgroundColor: `var(--${stop})` }}
                />
                <code className="font-mono">{stop.replace('vg-aurora-', '')}</code>
                <code className="font-mono uppercase">{primitives[stop]}</code>
              </li>
            ))}
          </ul>
        </div>
      </SubSection>

      <SubSection
        title="Paleta semântica"
        description="Cada estado tem três papéis: tinta (texto, ≥ 4,5:1), marca (indicador gráfico, ≥ 3:1) e fundo suave. Sobre o verde institucional, cada papel ganha uma variante clara."
      >
        <SemanticPalette context="default" />
        <div data-surface="inverse" className="mt-4 rounded-md bg-inverse p-4 text-ink sm:p-5">
          <p className="mb-3 text-sm text-ink-muted">
            No visor de estado (contexto inverso), os mesmos tokens apontam para variantes claras.
          </p>
          <SemanticPalette context="inverse" />
        </div>
      </SubSection>

      <SubSection
        title="Visualização de dados"
        description="Séries categóricas, todas com 3:1 ou mais sobre a superfície. Estados de monitoramento usam as cores semânticas, nunca estas."
      >
        <ul className="flex flex-wrap gap-x-6 gap-y-3">
          {chartTokens.map((token) => (
            <li key={token} className="flex items-center gap-2 text-sm text-ink-muted">
              <span
                aria-hidden="true"
                className="block h-3 w-8 rounded-xs"
                style={{ backgroundColor: `var(--color-${token})` }}
              />
              <code className="font-mono">{token}</code>
            </li>
          ))}
        </ul>
      </SubSection>

      <SubSection
        title="Contraste verificado"
        description="Pares de cor usados pelos componentes, calculados a partir dos tokens. O mesmo cálculo roda nos testes e reprova o build se um par cair abaixo do mínimo."
      >
        <div
          role="region"
          aria-label="Contraste dos pares semânticos"
          tabIndex={0}
          className="max-h-[28rem] [scrollbar-width:thin] [scrollbar-gutter:stable] overflow-auto rounded-lg bg-surface shadow-raised ring-1 ring-line/70"
        >
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 bg-sunken">
              <tr>
                <th scope="col" className="px-4 py-2 text-xs font-medium text-ink-muted">
                  Amostra
                </th>
                <th scope="col" className="px-4 py-2 text-xs font-medium text-ink-muted">
                  Par
                </th>
                <th scope="col" className="px-4 py-2 text-xs font-medium text-ink-muted">
                  Uso
                </th>
                <th scope="col" className="px-4 py-2 text-right text-xs font-medium text-ink-muted">
                  Razão
                </th>
                <th scope="col" className="px-4 py-2 text-right text-xs font-medium text-ink-muted">
                  Mínimo
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {contrastPairs.map((pair) => {
                const ratio = contrastRatio(
                  resolveSemantic(pair.foreground),
                  resolveSemantic(pair.background),
                )
                return (
                  <tr key={`${pair.foreground}-${pair.background}`}>
                    <td className="px-4 py-2">
                      <span
                        aria-hidden="true"
                        className="inline-flex h-7 w-12 items-center justify-center rounded-xs border border-line text-sm font-semibold"
                        style={{
                          color: `var(--color-${pair.foreground})`,
                          backgroundColor: `var(--color-${pair.background})`,
                        }}
                      >
                        {/* Pares de 3:1 são indicadores, não texto: a amostra é uma forma. */}
                        {pair.minimum === 4.5 ? (
                          'Aa'
                        ) : (
                          <span
                            className="block size-3 rotate-45 rounded-[1px]"
                            style={{ backgroundColor: `var(--color-${pair.foreground})` }}
                          />
                        )}
                      </span>
                    </td>
                    <td className="px-4 py-2 whitespace-nowrap">
                      <code className="font-mono text-xs">
                        {pair.foreground} / {pair.background}
                      </code>
                    </td>
                    <td className="px-4 py-2 text-ink-muted">{pair.usage}</td>
                    <td className="px-4 py-2 text-right font-medium tabular-nums">
                      {ratioFormatter.format(ratio)}:1
                    </td>
                    <td className="px-4 py-2 text-right text-ink-muted tabular-nums">
                      {ratioFormatter.format(pair.minimum)}:1
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-sm text-ink-muted">
          {contrastPairs.length} pares do tema claro nesta tabela (role para ver todos), mais{' '}
          {inverseContrastPairs.length} do visor noturno verificados nos testes;{' '}
          {Object.keys(semanticColors).length} tokens de cor.
        </p>
      </SubSection>

      <SubSection
        title="Tipografia"
        description="Funnel Display para títulos e números: aberta, com terminais retos e personalidade contida. Funnel Sans para a interface, da mesma família e altamente legível em tamanhos pequenos. Red Hat Mono só para o que é código: URLs, identificadores, seletores. Todas sob a licença SIL OFL 1.1, servidas pela própria aplicação."
      >
        <div className="grid gap-4 md:grid-cols-3">
          <Specimen label="Funnel Display, 300–800">
            <p className="font-display text-4xl font-semibold">Aa 0123</p>
            <p className="mt-2 text-sm text-ink-muted">Títulos, métricas, wordmark</p>
          </Specimen>
          <Specimen label="Funnel Sans, 300–800">
            <p className="font-sans text-4xl font-medium">Aa 0123</p>
            <p className="mt-2 text-sm text-ink-muted">Interface e texto corrido</p>
          </Specimen>
          <Specimen label="Red Hat Mono, 300–700">
            <p className="font-mono text-4xl">Aa 0123</p>
            <p className="mt-2 text-sm text-ink-muted">Somente conteúdo que é código</p>
          </Specimen>
        </div>
        <ol className="mt-8 divide-y divide-line border-y border-line">
          {typeScale.map((step) => (
            <li
              key={step.token}
              className="grid gap-1 py-4 md:grid-cols-[9rem_minmax(0,1fr)] md:items-baseline md:gap-6"
            >
              <span className="text-sm text-ink-muted">
                <code className="font-mono text-ink">{step.token}</code>{' '}
                <span className="tabular-nums">{step.size}</span>
              </span>
              <span className={`${step.className} min-w-0 break-words text-ink`}>
                {step.sample}
              </span>
            </li>
          ))}
        </ol>
      </SubSection>

      <SubSection
        title="Espaçamento, raio e elevação"
        description="Grade de 4 px. Os passos abaixo são os usados; valores intermediários exigem motivo. Raios crescem com a hierarquia do elemento e sombras são curtas, tingidas de verde."
      >
        <div className="grid gap-8 lg:grid-cols-3">
          <Specimen label="Espaçamento (múltiplos de 4 px)">
            <ul className="flex flex-col gap-2">
              {spacingSteps.map((step) => (
                <li key={step} className="flex items-center gap-3 text-sm">
                  <code className="w-8 shrink-0 font-mono text-xs text-ink-muted">{step}</code>
                  <span
                    aria-hidden="true"
                    className="block h-2.5 rounded-xs bg-chart-2"
                    style={{ width: `calc(var(--spacing) * ${String(step)})` }}
                  />
                  <span className="text-ink-muted tabular-nums">{step * 4} px</span>
                </li>
              ))}
            </ul>
          </Specimen>
          <Specimen label="Raios">
            <ul className="grid grid-cols-2 gap-4">
              {radii.map((radius) => (
                <li key={radius.token}>
                  <span
                    aria-hidden="true"
                    className={`block h-14 border border-line-strong bg-sunken ${radius.className}`}
                  />
                  <p className="mt-1.5 text-sm font-medium">
                    {radius.px}{' '}
                    <code className="font-mono text-xs text-ink-muted">{radius.token}</code>
                  </p>
                  <p className="text-xs text-ink-muted">{radius.use}</p>
                </li>
              ))}
            </ul>
          </Specimen>
          <Specimen label="Elevação" frame="canvas">
            <ul className="flex flex-col gap-5">
              {shadows.map((shadow) => (
                <li key={shadow.token} className="flex items-center gap-4">
                  <span
                    aria-hidden="true"
                    className={`block h-12 w-16 shrink-0 rounded-md bg-surface ${shadow.className}`}
                  />
                  <span className="min-w-0">
                    <code className="font-mono text-xs text-ink">{shadow.token}</code>
                    <span className="block text-sm text-ink-muted">{shadow.use}</span>
                  </span>
                </li>
              ))}
            </ul>
          </Specimen>
        </div>
      </SubSection>

      <SubSection
        title="Movimento e camadas"
        description="Movimento só responde a uma ação e mostra o que mudou. Curvas: ease-standard (mudanças de estado), ease-enter (o que surge), ease-exit (o que sai). Com prefers-reduced-motion, durações caem a zero e animações contínuas param."
      >
        <div className="grid gap-4 md:grid-cols-2">
          <dl className="divide-y divide-line rounded-lg bg-surface shadow-raised ring-1 ring-line/70">
            {motion.map((item) => (
              <div
                key={item.token}
                className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 px-4 py-2.5"
              >
                <dt>
                  <code className="font-mono text-xs text-ink">{item.token}</code>
                  <span className="block text-sm text-ink-muted">{item.use}</span>
                </dt>
                <dd className="self-center text-sm font-medium tabular-nums">{item.value}</dd>
              </div>
            ))}
          </dl>
          <dl className="divide-y divide-line rounded-lg bg-surface shadow-raised ring-1 ring-line/70">
            {layers.map((item) => (
              <div
                key={item.token}
                className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 px-4 py-2.5"
              >
                <dt>
                  <code className="font-mono text-xs text-ink">{item.token}</code>
                  <span className="block text-sm text-ink-muted">{item.use}</span>
                </dt>
                <dd className="self-center text-sm font-medium tabular-nums">{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </SubSection>
    </GallerySection>
  )
}
