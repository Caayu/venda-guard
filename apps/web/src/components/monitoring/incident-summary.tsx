import type { ReactNode } from 'react'

import { cx } from '@/components/ui/cx'
import { StatusGlyph } from '@/components/ui/status-indicator'

import { dateTimeFormatter, formatDuration, isSameDisplayDay, timeFormatter } from './format'

export type IncidentSeverity = 'critical' | 'major' | 'minor'

export interface Incident {
  /** Identificador exibido para referência e suporte. */
  id: string
  title: string
  severity: IncidentSeverity
  state: 'open' | 'resolved'
  /** Etapa da jornada em que o problema foi observado. */
  step: string
  /**
   * O que pode acontecer com as vendas, em linguagem do lojista. É uma consequência
   * potencial: o incidente vem de verificações sintéticas, não de compras de clientes.
   */
  consequence: string
  /** O que a verificação registrou (ex.: resposta HTTP, captura de tela). */
  evidence?: string
  /** ISO 8601 */
  startedAt: string
  /** ISO 8601, somente quando resolvido. */
  resolvedAt?: string
}

// A severidade é histórica (a gravidade observada); o estado é atual (em aberto ou
// resolvido). Por isso usam vocabulários visuais diferentes: forma + cor para a severidade,
// rótulo com contorno para o estado.
const severity: Record<
  IncidentSeverity,
  { label: string; level: 1 | 2 | 3; band: string; ink: string }
> = {
  critical: {
    label: 'Severidade crítica',
    level: 3,
    band: 'bg-danger-soft',
    ink: 'text-danger-ink',
  },
  major: {
    label: 'Severidade alta',
    level: 2,
    band: 'bg-warning-soft',
    ink: 'text-warning-ink',
  },
  minor: {
    label: 'Severidade baixa',
    level: 1,
    band: 'bg-sunken',
    ink: 'text-ink-muted',
  },
}

/**
 * Medidor de severidade: três barras crescentes, preenchidas conforme o nível. Vocabulário
 * próprio, diferente das formas de estado da jornada (círculo, triângulo, losango…): severidade
 * é intensidade, não resultado. Decorativo; o texto ao lado diz o nível.
 */
function SeverityMeter({ level }: { level: 1 | 2 | 3 }) {
  return (
    <svg viewBox="0 0 14 12" aria-hidden="true" className="h-3 w-3.5 shrink-0">
      {[0, 1, 2].map((index) => (
        <rect
          key={index}
          x={index * 5}
          y={8 - index * 4}
          width="3.5"
          height={4 + index * 4}
          rx="1"
          fill={index < level ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth={index < level ? 0 : 1}
          opacity={index < level ? 1 : 0.45}
        />
      ))}
    </svg>
  )
}

interface IncidentSummaryProps {
  incident: Incident
  headingLevel?: 'h2' | 'h3' | 'h4' | 'h5'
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
      className={cx(
        'min-w-0 overflow-hidden rounded-lg border border-line bg-surface shadow-raised',
        className,
      )}
    >
      <header
        className={cx(
          'flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2.5 sm:px-5',
          resolved ? 'bg-sunken' : tone.band,
        )}
      >
        <span
          className={cx(
            'inline-flex items-center gap-2 text-sm font-semibold',
            resolved ? 'text-ink-muted' : tone.ink,
          )}
        >
          <SeverityMeter level={tone.level} />
          {tone.label}
        </span>
        <span
          className={cx(
            'inline-flex items-center gap-1.5 rounded-full border px-2 text-xs leading-5 font-medium',
            resolved
              ? 'border-success-mark bg-surface text-success-ink'
              : 'border-line-strong bg-surface text-ink',
          )}
        >
          {resolved ? (
            <>
              <StatusGlyph status="operational" className="size-2" />
              Resolvido
            </>
          ) : (
            <>
              <span aria-hidden="true" className="size-2 rounded-full border-2 border-current" />
              Em aberto
            </>
          )}
        </span>
        <code translate="no" className="ml-auto font-mono text-xs text-ink-muted">
          {incident.id}
        </code>
      </header>

      <div className="px-4 py-4 sm:px-5 sm:py-5">
        <Heading id={titleId} className="text-lg font-semibold break-words">
          {incident.title}
        </Heading>
        <dl className="mt-3 grid gap-x-6 gap-y-2.5 text-sm sm:grid-cols-[max-content_minmax(0,1fr)]">
          <dt className="text-ink-muted">Etapa afetada</dt>
          <dd className="font-medium text-ink">{incident.step}</dd>
          <dt className="text-ink-muted">Consequência potencial</dt>
          <dd className="text-ink">{incident.consequence}</dd>
          {incident.evidence !== undefined && (
            <>
              <dt className="text-ink-muted">Evidência</dt>
              <dd className="text-ink">{incident.evidence}</dd>
            </>
          )}
          <dt className="text-ink-muted">{resolved ? 'Período' : 'Aberto desde'}</dt>
          <dd className="text-ink tabular-nums">
            <time dateTime={incident.startedAt}>
              {dateTimeFormatter.format(new Date(incident.startedAt))}
            </time>
            {resolved && incident.resolvedAt !== undefined && (
              <>
                {' até '}
                <time dateTime={incident.resolvedAt}>
                  {(isSameDisplayDay(incident.startedAt, incident.resolvedAt)
                    ? timeFormatter
                    : dateTimeFormatter
                  ).format(new Date(incident.resolvedAt))}
                </time>{' '}
                <span className="whitespace-nowrap text-ink-muted">
                  ({formatDuration(incident.startedAt, incident.resolvedAt)})
                </span>
              </>
            )}
          </dd>
        </dl>
        {action !== undefined && <div className="mt-4">{action}</div>}
      </div>
    </article>
  )
}
