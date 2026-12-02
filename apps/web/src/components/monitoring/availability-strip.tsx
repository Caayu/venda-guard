import { cx } from '@/components/ui/cx'

import { percentFormatter, timeFormatter } from './format'
import { describeChecks, summarizeChecks, type CheckRecord } from './summaries'

interface AvailabilityStripProps {
  /** Período representado, ex.: "Últimas 48 verificações". */
  title: string
  checks: readonly CheckRecord[]
  className?: string
}

// Leitura de sismógrafo: a altura da marca cresce com a gravidade. Mesmo sem cor, uma falha
// é a marca mais alta; a inconclusiva é a única vazada e hachurada.
const markByStatus: Record<CheckRecord['status'], string> = {
  operational: 'h-1.5 bg-success-mark',
  degraded: 'h-4 bg-warning-mark',
  failing: 'h-full bg-danger-mark',
  inconclusive: 'h-4 border border-inconclusive-mark pattern-inconclusive',
}

const legend: { status: CheckRecord['status']; label: string; swatch: string }[] = [
  { status: 'operational', label: 'Operacional', swatch: 'h-1.5 bg-success-mark' },
  { status: 'degraded', label: 'Com degradação', swatch: 'h-2.5 bg-warning-mark' },
  { status: 'failing', label: 'Falha', swatch: 'h-3.5 bg-danger-mark' },
  {
    status: 'inconclusive',
    label: 'Inconclusiva',
    swatch: 'h-2.5 border border-inconclusive-mark pattern-inconclusive',
  },
]

/** Histórico compacto de verificações, da mais antiga (esquerda) à mais recente (direita). */
export function AvailabilityStrip({ title, checks, className }: AvailabilityStripProps) {
  const summary = summarizeChecks(checks)
  const first = checks[0]
  const last = checks.at(-1)

  return (
    <figure className={cx('min-w-0', className)}>
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="font-medium text-ink">{title}</span>
        <span className="text-sm text-ink-muted">
          {summary.availability === null ? (
            'Sem verificações conclusivas'
          ) : (
            <>
              <span className="font-display text-md font-semibold text-ink tabular-nums">
                {percentFormatter.format(summary.availability)}
              </span>{' '}
              das verificações conclusivas concluíram a jornada
            </>
          )}
        </span>
      </figcaption>

      <div
        role="img"
        aria-label={describeChecks(summary)}
        className="mt-3 flex h-10 items-end justify-between gap-0.5 border-b border-line-strong"
      >
        {checks.map((check) => (
          <span
            key={check.at}
            className={cx('w-full max-w-2 min-w-px rounded-t-xs', markByStatus[check.status])}
          />
        ))}
      </div>

      {first !== undefined && last !== undefined && (
        <div className="mt-1.5 flex justify-between text-xs text-ink-muted tabular-nums">
          <time dateTime={first.at}>{timeFormatter.format(new Date(first.at))}</time>
          <time dateTime={last.at}>{timeFormatter.format(new Date(last.at))}</time>
        </div>
      )}

      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-ink-muted">
        {legend.map((item) => (
          <li key={item.status} className="flex items-end gap-2">
            <span aria-hidden="true" className={cx('block w-1.5 rounded-t-xs', item.swatch)} />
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
