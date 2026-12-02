import type { ReactNode } from 'react'

import { cx } from './cx'

type HeadingLevel = 'h2' | 'h3' | 'h4'

interface EmptyStateProps {
  title: string
  /** O que o usuário pode fazer a seguir: um estado vazio é um convite à ação. */
  description: string
  icon?: ReactNode
  action?: ReactNode
  headingLevel?: HeadingLevel
  className?: string
}

export function EmptyState({
  title,
  description,
  icon,
  action,
  headingLevel: Heading = 'h3',
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cx(
        'flex flex-col items-start gap-3 rounded-md border border-dashed border-line-strong px-5 py-8 sm:px-8',
        className,
      )}
    >
      {icon !== undefined && (
        <span aria-hidden="true" className="text-ink-muted [&_svg]:size-6 [&_svg]:stroke-[1.5]">
          {icon}
        </span>
      )}
      <div className="max-w-prose">
        <Heading className="font-display text-lg font-semibold text-ink">{title}</Heading>
        <p className="mt-1 text-ink-muted">{description}</p>
      </div>
      {action !== undefined && <div className="mt-1">{action}</div>}
    </div>
  )
}

interface ErrorStateProps {
  title: string
  /** O que aconteceu, sem jargão e sem pedir desculpas. */
  description: string
  /** Como resolver ou o que tentar a seguir. */
  resolution: string
  /** Identificador técnico para suporte (ex.: código da requisição). */
  reference?: string
  action?: ReactNode
  headingLevel?: HeadingLevel
  className?: string
}

export function ErrorState({
  title,
  description,
  resolution,
  reference,
  action,
  headingLevel: Heading = 'h3',
  className,
}: ErrorStateProps) {
  return (
    <div
      className={cx(
        'flex flex-col items-start gap-3 rounded-md border border-line bg-surface px-5 py-6 sm:px-8',
        className,
      )}
    >
      <div className="flex items-center gap-2 text-sm font-medium text-danger-ink">
        <svg viewBox="0 0 12 12" aria-hidden="true" className="size-3 text-danger-mark">
          <path d="M6 .4 11.6 6 6 11.6.4 6Z" fill="currentColor" />
        </svg>
        Não foi possível carregar
      </div>
      <div className="max-w-prose">
        <Heading className="font-display text-lg font-semibold text-ink">{title}</Heading>
        <p className="mt-1 text-ink">{description}</p>
        <p className="mt-2 text-ink-muted">{resolution}</p>
      </div>
      {reference !== undefined && (
        <p className="text-sm text-ink-muted">
          Código para o suporte:{' '}
          <code translate="no" className="font-mono text-ink">
            {reference}
          </code>
        </p>
      )}
      {action !== undefined && <div className="mt-1">{action}</div>}
    </div>
  )
}
