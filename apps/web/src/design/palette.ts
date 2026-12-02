/**
 * Espelho tipado das primitivas de cor de `app/globals.css`. Usado pela galeria (amostras) e
 * pelos testes de contraste. `palette.test.ts` garante que este arquivo e o CSS não divergem.
 */
export const primitives = {
  'vg-white': '#ffffff',
  'vg-paper-50': '#f7f8f4',
  'vg-paper-100': '#eef1eb',
  'vg-paper-200': '#e3e8e2',
  'vg-paper-300': '#d8dfda',
  'vg-paper-500': '#7f8a85',
  'vg-paper-700': '#56615c',
  'vg-paper-900': '#202725',
  'vg-forest-950': '#0f2d27',
  'vg-forest-900': '#173e37',
  'vg-forest-800': '#1f5047',
  'vg-mint-300': '#b6edc8',
  'vg-mint-100': '#e2f5e8',
  'vg-green-700': '#1b6544',
  'vg-green-500': '#2c8a5c',
  'vg-green-100': '#e3f2e8',
  'vg-amber-800': '#7a4b00',
  'vg-amber-600': '#a86a00',
  'vg-amber-100': '#faefd7',
  'vg-red-700': '#a11f2a',
  'vg-red-600': '#c42f3a',
  'vg-red-100': '#fbe7e6',
  'vg-indigo-700': '#45507a',
  'vg-indigo-500': '#67719a',
  'vg-indigo-100': '#ebedf5',
  'vg-teal-600': '#2f7c86',
  'vg-ochre-600': '#a0661b',
  'vg-plum-600': '#7a4e8c',
} as const

export type Primitive = keyof typeof primitives

/** Tokens semânticos de cor (sem o prefixo `--color-`) e a primitiva que cada um usa. */
export const semanticColors = {
  canvas: 'vg-paper-50',
  surface: 'vg-white',
  sunken: 'vg-paper-100',
  hover: 'vg-paper-200',
  inverse: 'vg-forest-900',
  ink: 'vg-paper-900',
  'ink-muted': 'vg-paper-700',
  'ink-inverse': 'vg-paper-50',
  'ink-link': 'vg-forest-900',
  line: 'vg-paper-300',
  'line-strong': 'vg-paper-500',
  action: 'vg-forest-900',
  'action-hover': 'vg-forest-950',
  'on-action': 'vg-paper-50',
  accent: 'vg-mint-300',
  'accent-soft': 'vg-mint-100',
  'on-accent': 'vg-forest-900',
  'success-ink': 'vg-green-700',
  'success-mark': 'vg-green-500',
  'success-soft': 'vg-green-100',
  'warning-ink': 'vg-amber-800',
  'warning-mark': 'vg-amber-600',
  'warning-soft': 'vg-amber-100',
  'danger-ink': 'vg-red-700',
  'danger-mark': 'vg-red-600',
  'danger-soft': 'vg-red-100',
  'inconclusive-ink': 'vg-indigo-700',
  'inconclusive-mark': 'vg-indigo-500',
  'inconclusive-soft': 'vg-indigo-100',
  focus: 'vg-forest-900',
  'focus-inverse': 'vg-mint-300',
  'chart-1': 'vg-forest-900',
  'chart-2': 'vg-teal-600',
  'chart-3': 'vg-ochre-600',
  'chart-4': 'vg-plum-600',
  'chart-5': 'vg-paper-700',
  'chart-grid': 'vg-paper-300',
} as const satisfies Record<string, Primitive>

export type SemanticColor = keyof typeof semanticColors

/**
 * Pares de cor efetivamente usados pelos componentes, com o contraste mínimo exigido:
 * 4,5 para texto normal (WCAG 1.4.3) e 3 para indicadores, bordas de controle e foco (1.4.11).
 */
export const contrastPairs: readonly {
  foreground: SemanticColor
  background: SemanticColor
  minimum: 3 | 4.5
  usage: string
}[] = [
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
  { foreground: 'on-accent', background: 'accent', minimum: 4.5, usage: 'seleção de texto' },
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

export function resolveSemantic(token: SemanticColor): string {
  return primitives[semanticColors[token]]
}
