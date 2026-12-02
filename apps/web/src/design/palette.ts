/**
 * Espelho tipado das primitivas de cor de `app/globals.css`. Usado pela galeria (amostras) e
 * pelos testes de contraste. `palette.test.ts` garante que este arquivo e o CSS não divergem.
 */
export const primitives = {
  'vg-white': '#ffffff',
  'vg-mist-50': '#f5f7fb',
  'vg-mist-100': '#edf1f7',
  'vg-mist-200': '#e3e8f1',
  'vg-mist-300': '#d9dfea',
  'vg-slate-500': '#7d88a6',
  'vg-slate-600': '#5a6687',
  'vg-ice-50': '#f4f6ff',
  'vg-midnight-200': '#aab4d4',
  'vg-midnight-400': '#5d6a96',
  'vg-midnight-700': '#26315a',
  'vg-midnight-800': '#131f45',
  'vg-midnight-900': '#0b1533',
  'vg-midnight-950': '#070e24',
  'vg-indigo-100': '#eceaff',
  'vg-indigo-300': '#a99dff',
  'vg-indigo-600': '#4c3cf2',
  'vg-indigo-700': '#3a2bd6',
  'vg-aurora-cyan': '#22c3ee',
  'vg-aurora-azure': '#4d7cff',
  'vg-aurora-indigo': '#6a4cf5',
  'vg-aurora-violet': '#b15cf0',
  'vg-aurora-orchid': '#ec7bc8',
  'vg-green-700': '#067a55',
  'vg-green-600': '#0e9a6a',
  'vg-green-50': '#e3f7ef',
  'vg-amber-800': '#8a4b00',
  'vg-amber-600': '#c27800',
  'vg-amber-50': '#fff3dc',
  'vg-rose-700': '#c0193f',
  'vg-rose-600': '#e11d48',
  'vg-rose-50': '#ffe8ee',
  'vg-steel-700': '#4b5880',
  'vg-steel-500': '#7682a8',
  'vg-steel-50': '#eef0f8',
  'vg-green-300': '#4ddba3',
  'vg-amber-300': '#ffc35a',
  'vg-rose-300': '#ff7d96',
  'vg-steel-200': '#b9c1e6',
  'vg-midnight-tint-green': '#163545',
  'vg-midnight-tint-amber': '#323139',
  'vg-midnight-tint-rose': '#322643',
  'vg-midnight-tint-steel': '#273050',
  'vg-cyan-700': '#0e8fb5',
  'vg-violet-600': '#9b4fe0',
  'vg-orchid-700': '#c2408f',
} as const

export type Primitive = keyof typeof primitives

/** Paradas do gradiente aurora, na ordem (amostras e ilustrações; nunca cores de estado). */
export const auroraStops = [
  'vg-aurora-cyan',
  'vg-aurora-azure',
  'vg-aurora-indigo',
  'vg-aurora-violet',
  'vg-aurora-orchid',
] as const satisfies readonly Primitive[]

/** Tokens semânticos de cor (sem o prefixo `--color-`) e a primitiva que cada um usa. */
export const semanticColors = {
  canvas: 'vg-mist-50',
  surface: 'vg-white',
  sunken: 'vg-mist-100',
  hover: 'vg-mist-200',
  inverse: 'vg-midnight-900',
  ink: 'vg-midnight-900',
  'ink-muted': 'vg-slate-600',
  'ink-inverse': 'vg-ice-50',
  'ink-link': 'vg-indigo-600',
  line: 'vg-mist-300',
  'line-strong': 'vg-slate-500',
  action: 'vg-midnight-900',
  'action-hover': 'vg-midnight-800',
  'on-action': 'vg-white',
  accent: 'vg-indigo-300',
  'accent-soft': 'vg-indigo-100',
  'on-accent': 'vg-indigo-700',
  'success-ink': 'vg-green-700',
  'success-mark': 'vg-green-600',
  'success-soft': 'vg-green-50',
  'warning-ink': 'vg-amber-800',
  'warning-mark': 'vg-amber-600',
  'warning-soft': 'vg-amber-50',
  'danger-ink': 'vg-rose-700',
  'danger-mark': 'vg-rose-600',
  'danger-soft': 'vg-rose-50',
  'inconclusive-ink': 'vg-steel-700',
  'inconclusive-mark': 'vg-steel-500',
  'inconclusive-soft': 'vg-steel-50',
  focus: 'vg-indigo-600',
  'focus-inverse': 'vg-indigo-300',
  'chart-1': 'vg-indigo-600',
  'chart-2': 'vg-cyan-700',
  'chart-3': 'vg-violet-600',
  'chart-4': 'vg-orchid-700',
  'chart-5': 'vg-slate-600',
  'chart-grid': 'vg-mist-300',
} as const satisfies Record<string, Primitive>

export type SemanticColor = keyof typeof semanticColors

/**
 * Contexto inverso (`[data-surface='inverse']` em globals.css): os mesmos tokens semânticos,
 * redefinidos para o azul-noite. Tokens ausentes aqui mantêm o valor padrão.
 */
export const inverseSemanticColors = {
  surface: 'vg-midnight-900',
  sunken: 'vg-midnight-950',
  hover: 'vg-midnight-800',
  ink: 'vg-ice-50',
  'ink-muted': 'vg-midnight-200',
  'ink-link': 'vg-indigo-300',
  line: 'vg-midnight-700',
  'line-strong': 'vg-midnight-400',
  action: 'vg-indigo-300',
  'action-hover': 'vg-indigo-100',
  'on-action': 'vg-midnight-900',
  focus: 'vg-indigo-300',
  'success-ink': 'vg-green-300',
  'success-mark': 'vg-green-300',
  'success-soft': 'vg-midnight-tint-green',
  'warning-ink': 'vg-amber-300',
  'warning-mark': 'vg-amber-300',
  'warning-soft': 'vg-midnight-tint-amber',
  'danger-ink': 'vg-rose-300',
  'danger-mark': 'vg-rose-300',
  'danger-soft': 'vg-midnight-tint-rose',
  'inconclusive-ink': 'vg-steel-200',
  'inconclusive-mark': 'vg-steel-200',
  'inconclusive-soft': 'vg-midnight-tint-steel',
} as const satisfies Partial<Record<SemanticColor, Primitive>>

export type ColorContext = 'default' | 'inverse'

interface ContrastPair {
  foreground: SemanticColor
  background: SemanticColor
  minimum: 3 | 4.5
  usage: string
}

/**
 * Pares de cor efetivamente usados pelos componentes, com o contraste mínimo exigido:
 * 4,5 para texto normal (WCAG 1.4.3) e 3 para indicadores, bordas de controle e foco (1.4.11).
 */
export const contrastPairs: readonly ContrastPair[] = [
  { foreground: 'ink', background: 'canvas', minimum: 4.5, usage: 'texto principal' },
  { foreground: 'ink', background: 'surface', minimum: 4.5, usage: 'texto em superfície' },
  { foreground: 'ink', background: 'sunken', minimum: 4.5, usage: 'texto em área rebaixada' },
  { foreground: 'ink', background: 'hover', minimum: 4.5, usage: 'item em hover' },
  { foreground: 'ink-muted', background: 'canvas', minimum: 4.5, usage: 'texto secundário' },
  { foreground: 'ink-muted', background: 'surface', minimum: 4.5, usage: 'texto secundário' },
  { foreground: 'ink-muted', background: 'sunken', minimum: 4.5, usage: 'cabeçalho de tabela' },
  { foreground: 'ink-muted', background: 'hover', minimum: 4.5, usage: 'ícone em hover' },
  { foreground: 'ink-link', background: 'surface', minimum: 4.5, usage: 'links' },
  { foreground: 'on-action', background: 'action', minimum: 4.5, usage: 'botão primário' },
  { foreground: 'on-action', background: 'action-hover', minimum: 4.5, usage: 'botão em hover' },
  { foreground: 'ink-inverse', background: 'inverse', minimum: 4.5, usage: 'superfície escura' },
  { foreground: 'accent', background: 'inverse', minimum: 4.5, usage: 'destaque no escuro' },
  { foreground: 'ink', background: 'accent-soft', minimum: 4.5, usage: 'seleção de texto' },
  { foreground: 'on-accent', background: 'accent-soft', minimum: 4.5, usage: 'item ativo' },
  { foreground: 'on-action', background: 'danger-mark', minimum: 4.5, usage: 'botão destrutivo' },
  { foreground: 'success-ink', background: 'success-soft', minimum: 4.5, usage: 'badge/alerta' },
  { foreground: 'warning-ink', background: 'warning-soft', minimum: 4.5, usage: 'badge/alerta' },
  { foreground: 'danger-ink', background: 'danger-soft', minimum: 4.5, usage: 'badge/alerta' },
  {
    foreground: 'inconclusive-ink',
    background: 'inconclusive-soft',
    minimum: 4.5,
    usage: 'badge/alerta',
  },
  { foreground: 'success-ink', background: 'surface', minimum: 4.5, usage: 'rótulo de estado' },
  { foreground: 'warning-ink', background: 'surface', minimum: 4.5, usage: 'rótulo de estado' },
  { foreground: 'danger-ink', background: 'surface', minimum: 4.5, usage: 'mensagem de erro' },
  {
    foreground: 'inconclusive-ink',
    background: 'surface',
    minimum: 4.5,
    usage: 'rótulo de estado',
  },
  { foreground: 'line-strong', background: 'surface', minimum: 3, usage: 'borda de controle' },
  { foreground: 'line-strong', background: 'canvas', minimum: 3, usage: 'borda de controle' },
  { foreground: 'focus', background: 'canvas', minimum: 3, usage: 'anel de foco' },
  { foreground: 'focus', background: 'surface', minimum: 3, usage: 'anel de foco' },
  { foreground: 'focus-inverse', background: 'inverse', minimum: 3, usage: 'foco no escuro' },
  { foreground: 'action', background: 'surface', minimum: 3, usage: 'controle marcado' },
  { foreground: 'success-mark', background: 'surface', minimum: 3, usage: 'indicador' },
  { foreground: 'warning-mark', background: 'surface', minimum: 3, usage: 'indicador' },
  { foreground: 'danger-mark', background: 'surface', minimum: 3, usage: 'indicador' },
  { foreground: 'inconclusive-mark', background: 'surface', minimum: 3, usage: 'indicador' },
  { foreground: 'success-mark', background: 'canvas', minimum: 3, usage: 'indicador' },
  { foreground: 'warning-mark', background: 'canvas', minimum: 3, usage: 'indicador' },
  { foreground: 'danger-mark', background: 'canvas', minimum: 3, usage: 'indicador' },
  { foreground: 'inconclusive-mark', background: 'canvas', minimum: 3, usage: 'indicador' },
  { foreground: 'success-mark', background: 'success-soft', minimum: 3, usage: 'ícone em alerta' },
  { foreground: 'warning-mark', background: 'warning-soft', minimum: 3, usage: 'ícone em alerta' },
  { foreground: 'danger-mark', background: 'danger-soft', minimum: 3, usage: 'ícone em alerta' },
  {
    foreground: 'inconclusive-mark',
    background: 'inconclusive-soft',
    minimum: 3,
    usage: 'ícone em alerta',
  },
  { foreground: 'chart-1', background: 'surface', minimum: 3, usage: 'série de dados' },
  { foreground: 'chart-2', background: 'surface', minimum: 3, usage: 'série de dados' },
  { foreground: 'chart-3', background: 'surface', minimum: 3, usage: 'série de dados' },
  { foreground: 'chart-4', background: 'surface', minimum: 3, usage: 'série de dados' },
  { foreground: 'chart-5', background: 'surface', minimum: 3, usage: 'série de dados' },
]

/**
 * Pares usados dentro do contexto inverso (visor de estado), resolvidos com
 * `inverseSemanticColors`. `surface` é o próprio verde institucional.
 */
export const inverseContrastPairs: readonly ContrastPair[] = [
  { foreground: 'ink', background: 'surface', minimum: 4.5, usage: 'texto no visor' },
  { foreground: 'ink-muted', background: 'surface', minimum: 4.5, usage: 'texto secundário' },
  { foreground: 'ink', background: 'sunken', minimum: 4.5, usage: 'texto em poço' },
  { foreground: 'ink-muted', background: 'sunken', minimum: 4.5, usage: 'texto em poço' },
  { foreground: 'ink', background: 'hover', minimum: 4.5, usage: 'item em hover' },
  { foreground: 'ink-muted', background: 'hover', minimum: 3, usage: 'ícone em hover' },
  { foreground: 'ink-link', background: 'surface', minimum: 4.5, usage: 'links' },
  { foreground: 'line-strong', background: 'surface', minimum: 3, usage: 'trecho não alcançado' },
  { foreground: 'action', background: 'surface', minimum: 3, usage: 'trecho percorrido' },
  { foreground: 'on-action', background: 'action', minimum: 4.5, usage: 'botão primário' },
  { foreground: 'on-action', background: 'action-hover', minimum: 4.5, usage: 'botão em hover' },
  { foreground: 'focus', background: 'surface', minimum: 3, usage: 'anel de foco' },
  { foreground: 'success-ink', background: 'surface', minimum: 4.5, usage: 'rótulo de estado' },
  { foreground: 'warning-ink', background: 'surface', minimum: 4.5, usage: 'rótulo de estado' },
  { foreground: 'danger-ink', background: 'surface', minimum: 4.5, usage: 'rótulo de estado' },
  {
    foreground: 'inconclusive-ink',
    background: 'surface',
    minimum: 4.5,
    usage: 'rótulo de estado',
  },
  { foreground: 'success-mark', background: 'surface', minimum: 3, usage: 'estação' },
  { foreground: 'warning-mark', background: 'surface', minimum: 3, usage: 'estação' },
  { foreground: 'danger-mark', background: 'surface', minimum: 3, usage: 'estação' },
  { foreground: 'inconclusive-mark', background: 'surface', minimum: 3, usage: 'estação' },
  { foreground: 'ink', background: 'success-soft', minimum: 4.5, usage: 'motivo da etapa' },
  { foreground: 'ink', background: 'warning-soft', minimum: 4.5, usage: 'motivo da etapa' },
  { foreground: 'ink', background: 'danger-soft', minimum: 4.5, usage: 'motivo da etapa' },
  { foreground: 'ink', background: 'inconclusive-soft', minimum: 4.5, usage: 'motivo da etapa' },
  { foreground: 'danger-ink', background: 'danger-soft', minimum: 4.5, usage: 'badge/alerta' },
  { foreground: 'warning-ink', background: 'warning-soft', minimum: 4.5, usage: 'badge/alerta' },
  { foreground: 'success-ink', background: 'success-soft', minimum: 4.5, usage: 'badge/alerta' },
  {
    foreground: 'inconclusive-ink',
    background: 'inconclusive-soft',
    minimum: 4.5,
    usage: 'badge/alerta',
  },
  { foreground: 'danger-mark', background: 'danger-soft', minimum: 3, usage: 'estação decisiva' },
  {
    foreground: 'inconclusive-mark',
    background: 'inconclusive-soft',
    minimum: 3,
    usage: 'estação decisiva',
  },
]

function channelToLinear(channel: number): number {
  const value = channel / 255
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
}

/** Luminância relativa (WCAG 2.2) de uma cor `#rrggbb`. */
export function relativeLuminance(hex: string): number {
  const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex)
  if (!match) throw new Error(`cor inválida: ${hex}`)
  const [r, g, b] = match.slice(1).map((part) => channelToLinear(Number.parseInt(part, 16)))
  if (r === undefined || g === undefined || b === undefined) throw new Error(`cor inválida: ${hex}`)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** Razão de contraste (WCAG 2.2) entre duas cores, de 1 a 21. */
export function contrastRatio(a: string, b: string): number {
  const [lighter, darker] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x)
  if (lighter === undefined || darker === undefined) throw new Error('cores ausentes')
  return (lighter + 0.05) / (darker + 0.05)
}

type InverseToken = keyof typeof inverseSemanticColors

function isRedefinedInInverse(token: SemanticColor): token is InverseToken {
  return Object.hasOwn(inverseSemanticColors, token)
}

/** Hexadecimal de um token semântico no contexto padrão ou no inverso. */
export function resolveSemantic(token: SemanticColor, context: ColorContext = 'default'): string {
  if (context === 'inverse' && isRedefinedInInverse(token)) {
    return primitives[inverseSemanticColors[token]]
  }
  return primitives[semanticColors[token]]
}
