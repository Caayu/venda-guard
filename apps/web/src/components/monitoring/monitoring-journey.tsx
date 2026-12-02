import type { CSSProperties, ReactNode } from 'react'

import { cx } from '@/components/ui/cx'
import { statusTone, toneClasses, type CheckStatus } from '@/components/ui/status'
import { StatusGlyph } from '@/components/ui/status-indicator'

import { dateTimeFormatter, formatSeconds } from './format'
import {
  decisiveStepIndex,
  describeJourneyOutcome,
  journeyStatus,
  stepStatusText,
  summarizeJourney,
  type JourneyStep,
} from './summaries'

interface MonitoringJourneyProps {
  title: string
  steps: readonly JourneyStep[]
  /** Momento da verificação (ISO 8601). */
  checkedAt?: string
  /** Contexto curto sob a frase de resultado (ex.: desde quando e o que pode acontecer). */
  note?: ReactNode
  headingLevel?: 'h2' | 'h3' | 'h4'
  className?: string
}

// Halo da estação decisiva: anel no fundo suave do tom, visível sem depender da cor graças ao
// tamanho maior e à forma do estado.
const decisiveHalo: Partial<Record<CheckStatus, string>> = {
  failing: 'ring-danger-soft',
  inconclusive: 'ring-inconclusive-soft',
}

/**
 * A jornada de compra como uma linha de percurso: cada etapa é uma estação. O traço sólido
 * mostra até onde a verificação chegou; o tracejado, o trecho que ela não alcançou. A estação
 * que decidiu o resultado é maior, tem halo e traz o motivo logo abaixo. A frase de resultado
 * comunica tudo isso sem depender de forma ou cor.
 *
 * Funciona sobre papel e dentro de uma superfície `inverse` (o visor de estado): as cores vêm
 * dos tokens semânticos, que o contexto inverso redefine.
 */
export function MonitoringJourney({
  title,
  steps,
  checkedAt,
  note,
  headingLevel: Heading = 'h3',
  className,
}: MonitoringJourneyProps) {
  const outcome = summarizeJourney(steps)
  const overall = journeyStatus(outcome)
  const decisive = decisiveStepIndex(steps)
  const segments = Math.max(steps.length - 1, 1)

  return (
    <section className={cx('@container/journey min-w-0', className)} aria-label={title}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <Heading className="text-sm font-medium text-ink-muted">{title}</Heading>
        {checkedAt !== undefined && (
          <p className="text-sm text-ink-muted tabular-nums">
            Verificada em{' '}
            <time dateTime={checkedAt}>{dateTimeFormatter.format(new Date(checkedAt))}</time>
          </p>
        )}
      </div>
      <p
        className={cx(
          'mt-2 flex items-start gap-2.5 font-display text-xl font-medium',
          toneClasses[statusTone[overall]].ink,
        )}
      >
        <StatusGlyph status={overall} className="mt-2 size-3.5" />
        {describeJourneyOutcome(outcome)}
      </p>
      {note !== undefined && <div className="mt-1.5 max-w-prose text-ink-muted">{note}</div>}

      <ol className="mt-7 grid @lg/journey:auto-cols-fr @lg/journey:grid-flow-col @lg/journey:gap-x-4">
        {steps.map((step, index) => {
          const next = steps[index + 1]
          const nextReached = next !== undefined && next.status !== 'not-checked'
          const isDecisive = index === decisive
          const tone = toneClasses[statusTone[step.status]]
          const reached = step.status !== 'not-checked'
          // O gradiente de fluxo é um só ao longo de todos os trechos: cada trecho mostra a
          // sua fatia, e a luz para onde a verificação parou.
          const flow: CSSProperties & Record<'--flow-size' | '--flow-pos', string> = {
            '--flow-size': `${String(segments * 100)}%`,
            '--flow-pos': segments > 1 ? `${String((index / (segments - 1)) * 100)}%` : '0%',
          }
          return (
            <li
              key={step.id}
              className="relative grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3 pb-6 last:pb-0 @lg/journey:grid-cols-1 @lg/journey:grid-rows-[2rem_auto] @lg/journey:gap-y-3 @lg/journey:pb-0"
            >
              {next !== undefined && (
                <span
                  aria-hidden="true"
                  data-reached={nextReached || undefined}
                  style={nextReached ? flow : undefined}
                  className={cx(
                    'absolute rounded-full',
                    // Vertical (telas estreitas): do pé da estação até o topo da seguinte.
                    'top-[2.375rem] bottom-1.5 left-[0.9375rem] w-0.5',
                    // Horizontal: da borda da estação até a coluna seguinte.
                    '@lg/journey:top-[0.9375rem] @lg/journey:right-[-0.625rem] @lg/journey:bottom-auto @lg/journey:left-[2.375rem] @lg/journey:h-0.5 @lg/journey:w-auto',
                    nextReached
                      ? 'bg-flow-y [background-size:100%_var(--flow-size)] [background-position:0_var(--flow-pos)] @lg/journey:bg-flow @lg/journey:[background-size:var(--flow-size)_100%] @lg/journey:[background-position:var(--flow-pos)_0]'
                      : 'bg-[repeating-linear-gradient(180deg,var(--color-line-strong)_0_4px,transparent_4px_8px)] @lg/journey:bg-[repeating-linear-gradient(90deg,var(--color-line-strong)_0_6px,transparent_6px_11px)]',
                  )}
                />
              )}
              <span className="relative flex size-8 items-center justify-center">
                <span
                  className={cx(
                    'flex items-center justify-center rounded-full bg-surface',
                    isDecisive
                      ? cx('size-8 ring-4', decisiveHalo[step.status])
                      : 'size-6 ring-1 ring-line',
                  )}
                >
                  <StatusGlyph
                    status={step.status}
                    className={isDecisive ? 'size-4' : reached ? 'size-3' : 'size-3 opacity-80'}
                  />
                </span>
              </span>
              <div className="min-w-0 @lg/journey:pr-3">
                <p
                  className={cx(
                    'leading-6 font-medium break-words',
                    reached ? 'text-ink' : 'text-ink-muted',
                  )}
                >
                  {step.label}
                </p>
                <p className={cx('text-sm font-medium', reached ? tone.ink : 'text-ink-muted')}>
                  {stepStatusText(steps, index)}
                </p>
                {step.duration !== undefined && (
                  <p className="text-sm text-ink-muted tabular-nums">
                    <span className="sr-only">Respondeu em </span>
                    {formatSeconds(step.duration)}
                  </p>
                )}
                {step.detail !== undefined &&
                  (isDecisive ? (
                    <p
                      className={cx(
                        'relative mt-2 rounded-sm px-2.5 py-1.5 text-sm break-words text-ink',
                        tone.soft,
                        // Na linha horizontal, o motivo pode ocupar a coluna seguinte (que, depois
                        // da falha, só diz "Não alcançada"): evita um balão de cinco linhas.
                        next !== undefined &&
                          '@lg/journey:w-[calc(200%+1rem)] @lg/journey:max-w-64',
                      )}
                    >
                      {step.detail}
                    </p>
                  ) : (
                    <p className="mt-0.5 text-sm break-words text-ink-muted">{step.detail}</p>
                  ))}
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
