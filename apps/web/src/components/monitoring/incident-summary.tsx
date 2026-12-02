import type { ReactNode } from 'react'

import { cx } from '@/components/ui/cx'
import type { CheckStatus } from '@/components/ui/status'
import { StatusGlyph } from '@/components/ui/status-indicator'

import { dateTimeFormatter } from './format'

export type IncidentSeverity = 'critical' | 'major' | 'minor'

export interface Incident {
  /** Identificador exibido para referência e suporte. */
  id: string
  title: string
  severity: IncidentSeverity
  state: 'open' | 'resolved'
  /** Etapa da jornada em que o problema foi observado. */
  step: string
  /** O que pode acontecer com as vendas, em linguagem do lojista. */
  consequence: string
  /** ISO 8601 */
  startedAt: string
  /** ISO 8601, somente quando resolvido. */
  resolvedAt?: string
}

const severity: Record<
  IncidentSeverity,
  { label: string; glyph: CheckStatus; band: string; ink: string }
> = {
  critical: {
    label: 'Severidade crítica',
    glyph: 'failing',
    band: 'bg-danger-soft',
    ink: 'text-danger-ink',
  },
  major: {
    label: 'Severidade alta',
    glyph: 'degraded',
    band: 'bg-warning-soft',
    ink: 'text-warning-ink',
  },
  minor: {
    label: 'Severidade baixa',
    glyph: 'not-checked',
    band: 'bg-sunken',
    ink: 'text-ink-muted',
  },
}

interface IncidentSummaryProps {
  incident: Incident
  headingLevel?: 'h2' | 'h3' | 'h4'
  /** Ação principal (ex.: abrir evidências). */
  action?: ReactNode
  className?: string
}

export function IncidentSummary({
  incident,
  headingLevel: Heading = 'h3',
  action,
  className,
}: IncidentSummaryProps) {
  const resolved = incident.state === 'resolved'
  const tone = severity[incident.severity]
  const titleId = `incidente-${incident.id}`

  return (
    <article
      aria-labelledby={titleId}
      className={cx('min-w-0 overflow-hidden rounded-md border border-line bg-surface', className)}
    >
      <header
        className={cx(
          'flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2.5 sm:px-5',
          resolved ? 'bg-sunken' : tone.band,
        )}
      >
        {resolved ? (
          <>
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-success-ink">
              <StatusGlyph status="operational" />
              Resolvido
            </span>
            <span className="text-sm text-ink-muted">{tone.label}</span>
          </>
        ) : (
          <>
            <span className={cx('inline-flex items-center gap-2 text-sm font-semibold', tone.ink)}>
              <StatusGlyph status={tone.glyph} />
              {tone.label}
            </span>
            <span className="text-sm text-ink">Em aberto</span>
          </>
        )}
        <code translate="no" className="ml-auto font-mono text-xs text-ink-muted">
          {incident.id}
        </code>
      </header>

      <div className="px-4 py-4 sm:px-5">
        <Heading id={titleId} className="text-lg font-semibold tracking-tight break-words">
          {incident.title}
        </Heading>
        <dl className="mt-3 grid gap-x-6 gap-y-2.5 text-sm sm:grid-cols-[max-content_minmax(0,1fr)]">
          <dt className="text-ink-muted">Etapa afetada</dt>
          <dd className="font-medium text-ink">{incident.step}</dd>
          <dt className="text-ink-muted">Consequência potencial</dt>
          <dd className="text-ink">{incident.consequence}</dd>
          <dt className="text-ink-muted">{resolved ? 'Período' : 'Início'}</dt>
          <dd className="text-ink tabular-nums">
            <time dateTime={incident.startedAt}>
              {dateTimeFormatter.format(new Date(incident.startedAt))}
            </time>
            {resolved && incident.resolvedAt !== undefined && (
              <>
                {' até '}
                <time dateTime={incident.resolvedAt}>
                  {dateTimeFormatter.format(new Date(incident.resolvedAt))}
                </time>
              </>
            )}
          </dd>
        </dl>
        {action !== undefined && <div className="mt-4">{action}</div>}
      </div>
    </article>
  )
}
