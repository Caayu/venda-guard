import { SYMBOL_DOT, SYMBOL_STROKE_PATH, SYMBOL_STROKE_WIDTH, WORDMARK_PATH } from './brand-paths'

/**
 * `brand`: traço verde institucional e ponto vivo, para fundos claros.
 * `reverse`: para superfícies `inverse` (verde profundo).
 * `mono`: herda `currentColor` em tudo (uso monocromático, impressão, marca-d'água).
 */
type LogoTone = 'brand' | 'reverse' | 'mono'

const toneColors: Record<LogoTone, { stroke: string; dot: string; text: string }> = {
  brand: { stroke: 'var(--vg-forest-900)', dot: 'var(--vg-green-500)', text: 'var(--color-ink)' },
  reverse: {
    stroke: 'var(--vg-paper-50)',
    dot: 'var(--vg-mint-300)',
    text: 'var(--vg-paper-50)',
  },
  mono: { stroke: 'currentColor', dot: 'currentColor', text: 'currentColor' },
}

function SymbolShapes({ tone }: { tone: LogoTone }) {
  const colors = toneColors[tone]
  return (
    <>
      <path
        d={SYMBOL_STROKE_PATH}
        fill="none"
        stroke={colors.stroke}
        strokeWidth={SYMBOL_STROKE_WIDTH}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={SYMBOL_DOT.cx} cy={SYMBOL_DOT.cy} r={SYMBOL_DOT.r} fill={colors.dot} />
    </>
  )
}

interface BrandProps {
  tone?: LogoTone
  className?: string
  /** Nome acessível. Use `null` quando o texto vizinho já nomeia a marca. */
  label?: string | null
}

function a11yProps(label: string | null) {
  return label === null
    ? ({ 'aria-hidden': true } as const)
    : ({ role: 'img', 'aria-label': label } as const)
}

/** Símbolo isolado (avatar, favicon, espaços quadrados). Caixa 32 × 32. */
export function BrandSymbol({ tone = 'brand', className, label = 'VendaGuard' }: BrandProps) {
  return (
    <svg viewBox="0 0 32 32" className={className} focusable="false" {...a11yProps(label)}>
      <SymbolShapes tone={tone} />
    </svg>
  )
}

/** Assinatura principal: símbolo + wordmark. Proporção 185 × 24. */
export function BrandLogo({ tone = 'brand', className, label = 'VendaGuard' }: BrandProps) {
  return (
    <svg viewBox="0 0 185 24" className={className} focusable="false" {...a11yProps(label)}>
      <g transform="translate(-3.4 -4)">
        <SymbolShapes tone={tone} />
      </g>
      <path transform="translate(32.5 22.4)" fill={toneColors[tone].text} d={WORDMARK_PATH} />
    </svg>
  )
}

/** Wordmark isolado, para quando o símbolo já aparece por perto. */
export function BrandWordmark({ tone = 'brand', className, label = 'VendaGuard' }: BrandProps) {
  return (
    <svg viewBox="0 -18.5 152.3 19" className={className} focusable="false" {...a11yProps(label)}>
      <path fill={toneColors[tone].text} d={WORDMARK_PATH} />
    </svg>
  )
}
