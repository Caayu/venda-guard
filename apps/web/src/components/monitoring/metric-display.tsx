import { ArrowDownRight, ArrowRight, ArrowUpRight } from 'lucide-react'
import type { ReactNode } from 'react'

import { cx } from '@/components/ui/cx'

import { formatMetric, type MetricFormat } from './format'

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
  size?: 'md' | 'lg'
}

const trendIcon = { up: ArrowUpRight, down: ArrowDownRight, flat: ArrowRight }
const sentimentColor = {
  positive: 'text-success-ink',
  negative: 'text-danger-ink',
  neutral: 'text-ink-muted',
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
  size = 'md',
}: MetricDisplayProps) {
  const formatted = formatMetric(value, format)
  const unitFirst = format === 'currency-brl'
  const Icon = trend === undefined ? null : trendIcon[trend.direction]

  const unit =
    formatted.unit === undefined ? null : (
      <span
        className={cx(
          'font-sans font-medium text-ink-muted',
          size === 'lg' ? 'text-xl' : 'text-md',
          unitFirst ? 'mr-1.5' : 'ml-0.5',
        )}
      >
        {formatted.unit}
      </span>
    )

  return (
    <div className="flex min-w-0 flex-col">
      <dt className="text-sm text-ink-muted">{label}</dt>
      <dd className="flex min-w-0 flex-col">
        <span
          className={cx(
            'mt-1 font-display font-medium tracking-tight text-ink tabular-nums',
            size === 'lg' ? 'text-4xl' : 'text-2xl',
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
              'mt-1.5 inline-flex items-start gap-1 text-sm font-medium',
              sentimentColor[trend.sentiment],
            )}
          >
            <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0" strokeWidth={2} />
            {trend.label}
          </span>
        )}
      </dd>
    </div>
  )
}
