import { cx } from '@/components/ui/cx'

import { formatDayMonthTime, percentFormatter, timeFormatter } from './format'
import {
  dayTicks,
  describeChecks,
  failureRuns,
  summarizeChecks,
  type CheckRecord,
} from './summaries'

interface AvailabilityStripProps {
  /** Período representado, ex.: "Últimas 48 verificações". */
  title: string
  checks: readonly CheckRecord[]
  className?: string
}

// Leitura de sismógrafo: a altura da marca cresce com a gravidade. Mesmo sem cor, a falha é a
// marca mais alta e a inconclusiva é a única vazada e hachurada — nunca parece um sucesso.
const markByStatus: Record<CheckRecord['status'], string> = {
  operational: 'h-[30%] bg-success-mark',
  degraded: 'h-[60%] bg-warning-mark',
  failing: 'h-full bg-danger-mark',
  inconclusive: 'h-[60%] border border-inconclusive-mark pattern-inconclusive',
}

const legend: { status: CheckRecord['status']; label: string }[] = [
  { status: 'operational', label: 'Operacional' },
  { status: 'degraded', label: 'Com degradação' },
  { status: 'failing', label: 'Falha' },
  { status: 'inconclusive', label: 'Inconclusiva' },
]

const percent = (fraction: number) => `${String(fraction * 100)}%`

/** Histórico compacto de verificações, da mais antiga (esquerda) à mais recente (direita). */
export function AvailabilityStrip({ title, checks, className }: AvailabilityStripProps) {
  const summary = summarizeChecks(checks)
  const runs = failureRuns(checks)
  const ticks = dayTicks(checks)
  const first = checks[0]
  const last = checks.at(-1)
  const total = checks.length

  return (
    <figure className={cx('@container min-w-0', className)}>
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <span className="font-medium text-ink">{title}</span>
        <span className="text-sm text-ink-muted">
          {summary.availability === null ? (
            'Sem verificações conclusivas'
          ) : (
            <>
              <span className="font-display text-lg font-medium text-ink tabular-nums">
                {percentFormatter.format(summary.availability)}
              </span>{' '}
              das verificações conclusivas concluíram a jornada
            </>
          )}
        </span>
      </figcaption>

      <div className="relative mt-4">
        {/* Faixa de fundo sob cada sequência de falhas: o incidente aparece como um bloco. */}
        {runs.map((run) => (
          <span
            key={run.start}
            aria-hidden="true"
            className="absolute -top-1.5 bottom-0 rounded-t-xs bg-danger-soft"
            style={{
              left: `calc(${percent(run.start / total)} - 2px)`,
              width: `calc(${percent(run.length / total)} + 4px)`,
            }}
          />
        ))}
        <div
          role="img"
          aria-label={describeChecks(summary)}
          className="relative flex h-14 items-end gap-px border-b border-line-strong sm:gap-0.5"
        >
          {checks.map((check) => (
            <span
              key={check.at}
              className={cx('min-w-px flex-1 rounded-t-[2px]', markByStatus[check.status])}
            />
          ))}
        </div>
        {/* Graduações de virada de dia, sobre a linha de base. */}
        {ticks.map((tick) => (
          <span
            key={tick.at}
            aria-hidden="true"
            className="absolute -bottom-1.5 h-1.5 w-px bg-line-strong"
            style={{ left: percent(tick.position) }}
          />
        ))}
      </div>

      {first !== undefined && last !== undefined && (
        <div className="relative mt-2 h-4 text-xs text-ink-muted tabular-nums">
          <time dateTime={first.at} className="absolute left-0">
            {formatDayMonthTime(first.at)}
          </time>
          {ticks.map((tick) => (
            <time
              key={tick.at}
              dateTime={tick.at}
              className="absolute hidden -translate-x-1/2 @lg:block"
              style={{ left: percent(tick.position) }}
            >
              {tick.label}
            </time>
          ))}
          <time dateTime={last.at} className="absolute right-0">
            {timeFormatter.format(new Date(last.at))}
          </time>
        </div>
      )}

      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-ink-muted">
        {legend.map((item) => (
          <li key={item.status} className="flex items-center gap-2 whitespace-nowrap">
            <span aria-hidden="true" className="flex h-4 w-2 items-end rounded-t-[1px] bg-hover">
              <span className={cx('block w-full rounded-t-[1px]', markByStatus[item.status])} />
            </span>
            <span>
              {item.label}{' '}
              <span className="font-medium text-ink tabular-nums">{summary[item.status]}</span>
            </span>
          </li>
        ))}
      </ul>
    </figure>
  )
}
