import { useId } from 'react'

import {
  SYMBOL_DOT,
  SYMBOL_GLYPH_STROKE_WIDTH,
  SYMBOL_GLYPH_TRANSFORM,
  SYMBOL_GRADIENT_STOPS,
  SYMBOL_STROKE_PATH,
  SYMBOL_TILE,
  WORDMARK_PATH,
} from './brand-paths'

/**
 * `brand`: ladrilho aurora e wordmark azul-noite, para fundos claros.
 * `reverse`: o mesmo ladrilho, com wordmark claro, para superfícies `inverse`.
 * `mono`: uma cor só (`currentColor`), com o traço recortado do ladrilho (impressão,
 * marca-d'água, contextos de uma cor).
 */
type LogoTone = 'brand' | 'reverse' | 'mono'

const wordmarkColor: Record<LogoTone, string> = {
  brand: 'var(--vg-midnight-900)',
  reverse: 'var(--vg-ice-50)',
  mono: 'currentColor',
}

/**
 * O ladrilho do símbolo (caixa 32 × 32). Cada instância gera ids próprios para o gradiente e
 * a máscara: várias marcas na mesma página não compartilham definições.
 */
function SymbolTile({ tone }: { tone: LogoTone }) {
  const id = useId()
  const gradientId = `${id}-aurora`
  const maskId = `${id}-recorte`
  const glyph = (color: string) => (
    <g transform={SYMBOL_GLYPH_TRANSFORM}>
      <path
        d={SYMBOL_STROKE_PATH}
        fill="none"
        style={{ stroke: color }}
        strokeWidth={SYMBOL_GLYPH_STROKE_WIDTH}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={SYMBOL_DOT.cx} cy={SYMBOL_DOT.cy} r={SYMBOL_DOT.r} style={{ fill: color }} />
    </g>
  )

  if (tone === 'mono') {
    return (
      <>
        <defs>
          <mask id={maskId}>
            <rect width={SYMBOL_TILE.size} height={SYMBOL_TILE.size} fill="white" />
            {glyph('black')}
          </mask>
        </defs>
        <rect
          width={SYMBOL_TILE.size}
          height={SYMBOL_TILE.size}
          rx={SYMBOL_TILE.radius}
          mask={`url(#${maskId})`}
          style={{ fill: 'currentColor' }}
        />
      </>
    )
  }

  return (
    <>
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          {SYMBOL_GRADIENT_STOPS.map((stop) => (
            <stop
              key={stop.offset}
              offset={stop.offset}
              style={{ stopColor: `var(--${stop.token})` }}
            />
          ))}
        </linearGradient>
      </defs>
      <rect
        width={SYMBOL_TILE.size}
        height={SYMBOL_TILE.size}
        rx={SYMBOL_TILE.radius}
        fill={`url(#${gradientId})`}
      />
      {glyph('var(--vg-white)')}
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
      <SymbolTile tone={tone} />
    </svg>
  )
}

/** Assinatura principal: ladrilho + wordmark. Proporção 185 × 24. */
export function BrandLogo({ tone = 'brand', className, label = 'VendaGuard' }: BrandProps) {
  return (
    <svg viewBox="0 0 185 24" className={className} focusable="false" {...a11yProps(label)}>
      <g transform="scale(0.75)">
        <SymbolTile tone={tone} />
      </g>
      <path
        transform="translate(32.5 22.4)"
        style={{ fill: wordmarkColor[tone] }}
        d={WORDMARK_PATH}
      />
    </svg>
  )
}

/** Wordmark isolado, para quando o símbolo já aparece por perto. */
export function BrandWordmark({ tone = 'brand', className, label = 'VendaGuard' }: BrandProps) {
  return (
    <svg viewBox="0 -18.5 152.3 19" className={className} focusable="false" {...a11yProps(label)}>
      <path style={{ fill: wordmarkColor[tone] }} d={WORDMARK_PATH} />
    </svg>
  )
}
