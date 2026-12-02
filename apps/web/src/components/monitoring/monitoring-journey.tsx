import { cx } from '@/components/ui/cx'
import { statusLabel, statusTone, toneClasses, type CheckStatus } from '@/components/ui/status'
import { StatusGlyph } from '@/components/ui/status-indicator'

import { dateTimeFormatter } from './format'
import { describeJourneyOutcome, summarizeJourney, type JourneyStep } from './summaries'

interface MonitoringJourneyProps {
  title: string
  steps: readonly JourneyStep[]
  /** Momento da verificação (ISO 8601). */
  checkedAt?: string
  headingLevel?: 'h2' | 'h3'
  className?: string
}

const haloByStatus: Partial<Record<CheckStatus, string>> = {
  failing: 'bg-danger-soft ring-4 ring-danger-soft',
  inconclusive: 'bg-inconclusive-soft ring-4 ring-inconclusive-soft',
}

function decisiveStatus(steps: readonly JourneyStep[]): CheckStatus {
  const outcome = summarizeJourney(steps)
  switch (outcome.kind) {
    case 'complete':
      return 'operational'
    case 'degraded':
      return 'degraded'
    case 'interrupted':
      return 'failing'
    case 'inconclusive':
      return 'inconclusive'
    case 'not-checked':
      return 'not-checked'
  }
}

/**
 * A jornada de compra como uma linha de percurso: cada etapa é uma estação. O traço sólido
 * mostra até onde a verificação chegou; o tracejado, o trecho que não foi alcançado. A frase
 * de resumo comunica o resultado sem depender da forma ou da cor.
 */
export function MonitoringJourney({
  title,
  steps,
  checkedAt,
  headingLevel: Heading = 'h3',
  className,
}: MonitoringJourneyProps) {
  const outcome = describeJourneyOutcome(summarizeJourney(steps))
  const decisive = decisiveStatus(steps)

  return (
    <section className={cx('min-w-0', className)} aria-label={title}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <Heading className="text-lg font-semibold tracking-tight">{title}</Heading>
        {checkedAt !== undefined && (
          <p className="text-sm text-ink-muted">
            Verificada em{' '}
            <time dateTime={checkedAt}>{dateTimeFormatter.format(new Date(checkedAt))}</time>
          </p>
        )}
      </div>
      <p
        className={cx(
          'mt-2 flex items-start gap-2 font-medium',
          toneClasses[statusTone[decisive]].ink,
        )}
      >
        <StatusGlyph status={decisive} className="mt-1.5" />
        {outcome}
      </p>

      <ol className="mt-6 grid gap-0 lg:auto-cols-fr lg:grid-flow-col lg:gap-4">
        {steps.map((step, index) => {
          const next = steps[index + 1]
          const nextReached = next !== undefined && next.status !== 'not-checked'
          return (
            <li key={step.id} className="relative flex gap-3 pb-6 lg:flex-col lg:gap-3 lg:pb-0">
              {next !== undefined && (
                <span
                  aria-hidden="true"
                  className={cx(
                    'absolute top-7 bottom-1 left-[11px] border-l-2 lg:top-[11px] lg:right-[-0.75rem] lg:bottom-auto lg:left-8 lg:border-t-2 lg:border-l-0',
                    nextReached ? 'border-action' : 'border-dashed border-line-strong',
                  )}
                />
              )}
              <span
                className={cx(
                  'relative flex size-6 shrink-0 items-center justify-center rounded-full bg-surface',
                  haloByStatus[step.status],
                )}
              >
                <StatusGlyph status={step.status} className="size-3.5" />
              </span>
              <div className="min-w-0 lg:pr-2">
                <p className="leading-6 font-medium break-words text-ink">{step.label}</p>
                <p className={cx('text-sm font-medium', toneClasses[statusTone[step.status]].ink)}>
                  {statusLabel[step.status]}
                </p>
                {step.detail !== undefined && (
                  <p className="mt-0.5 text-sm break-words text-ink-muted">{step.detail}</p>
                )}
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
