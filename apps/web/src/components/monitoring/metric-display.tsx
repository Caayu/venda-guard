import { ArrowDownRight, ArrowRight, ArrowUpRight } from 'lucide-react'
import { useId, type ReactNode } from 'react'

import { cx } from '@/components/ui/cx'

import { formatMetric, type MetricFormat } from './format'
import { sparklineGeometry } from './sparkline'

interface MetricTrend {
  direction: 'up' | 'down' | 'flat'
  /** Texto completo da variação: "0,4 ponto acima dos 30 dias anteriores". */
  label: string
  /** Se a variação é boa ou ruim para o lojista; a seta mostra só a direção. */
  sentiment: 'positive' | 'negative' | 'neutral'
}

interface MetricDisplayProps {
  label: string
  value: number
  format: MetricFormat
  /** Período ou base de comparação: "Últimos 30 dias". */
  context?: string
  trend?: MetricTrend
  /**
   * Série do período, da mais antiga à mais recente, desenhada como minissérie. É
   * complementar: o número, o contexto e a variação continuam dizendo tudo em texto.
   */
  series?: readonly number[]
  size?: 'md' | 'lg'
  /** Posicionamento (ex.: espaçamento dentro de uma grade de leituras). */
  className?: string
}

const trendIcon = { up: ArrowUpRight, down: ArrowDownRight, flat: ArrowRight }
const sentimentColor = {
  positive: 'text-success-ink',
  negative: 'text-danger-ink',
  neutral: 'text-ink-muted',
}

// Número e unidade em hierarquias diferentes: o número lê primeiro; a unidade, menor e sem
// peso, só o qualifica. Ambos na mesma linha de base.
const numberSize = { md: 'text-3xl', lg: 'text-4xl' }
const unitSize = { md: 'text-lg', lg: 'text-xl' }

const SPARK_WIDTH = 120
const SPARK_HEIGHT = 32

/** Minissérie decorativa: linha no gradiente de fluxo e área que se dissolve no fundo. */
function Sparkline({ values }: { values: readonly number[] }) {
  const id = useId()
  const geometry = sparklineGeometry(values, SPARK_WIDTH, SPARK_HEIGHT)
  if (geometry === null) return null
  return (
    <svg
      viewBox={`0 0 ${String(SPARK_WIDTH)} ${String(SPARK_HEIGHT)}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
      className="mt-3 h-8 w-full max-w-40 overflow-visible"
    >
      <defs>
        <linearGradient id={`${id}-linha`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" style={{ stopColor: 'var(--vg-aurora-cyan)' }} />
          <stop offset="0.55" style={{ stopColor: 'var(--vg-aurora-azure)' }} />
          <stop offset="1" style={{ stopColor: 'var(--vg-aurora-indigo)' }} />
        </linearGradient>
        <linearGradient id={`${id}-area`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--vg-aurora-indigo)', stopOpacity: 0.18 }} />
          <stop offset="1" style={{ stopColor: 'var(--vg-aurora-indigo)', stopOpacity: 0 }} />
        </linearGradient>
      </defs>
      <path d={geometry.area} fill={`url(#${id}-area)`} />
      <path
        d={geometry.line}
        fill="none"
        stroke={`url(#${id}-linha)`}
        strokeWidth="1.75"
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

/** Agrupa métricas como lista de descrição (rótulo → valor). */
export function MetricGroup({ className, children }: { className?: string; children: ReactNode }) {
  return <dl className={cx('grid gap-x-8 gap-y-6', className)}>{children}</dl>
}

/** Uma métrica: rótulo, número com unidade em hierarquia menor, contexto e variação. */
export function MetricDisplay({
  label,
  value,
  format,
  context,
  trend,
  series,
  size = 'md',
  className,
}: MetricDisplayProps) {
  const formatted = formatMetric(value, format)
  const unitFirst = format === 'currency-brl'
  const Icon = trend === undefined ? null : trendIcon[trend.direction]

  const unit =
    formatted.unit === undefined ? null : (
      <span
        className={cx(
          'font-sans font-normal tracking-normal text-ink-muted',
          unitSize[size],
          unitFirst ? 'mr-1.5' : 'ml-1',
        )}
      >
        {formatted.unit}
      </span>
    )

  return (
    <div className={cx('flex min-w-0 flex-col', className)}>
      <dt className="text-sm font-medium text-ink-muted">{label}</dt>
      <dd className="flex min-w-0 flex-col">
        <span
          className={cx(
            'mt-1.5 flex items-baseline font-display font-medium whitespace-nowrap text-ink tabular-nums',
            numberSize[size],
          )}
        >
          {unitFirst && unit}
          {formatted.value}
          {!unitFirst && unit}
        </span>
        {context !== undefined && <span className="mt-1 text-sm text-ink-muted">{context}</span>}
        {trend !== undefined && Icon !== null && (
          <span
            className={cx(
              'mt-2 inline-flex items-start gap-1 text-sm font-medium',
              sentimentColor[trend.sentiment],
            )}
          >
            <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0" strokeWidth={2} />
            {trend.label}
          </span>
        )}
        {series !== undefined && <Sparkline values={series} />}
      </dd>
    </div>
  )
}
