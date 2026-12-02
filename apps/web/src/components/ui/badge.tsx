import type { ReactNode } from 'react'

import { cx } from './cx'
import { toneClasses, type StatusTone } from './status'

type BadgeTone = StatusTone | 'accent'

interface BadgeProps {
  tone?: BadgeTone
  /** Ícone ou forma de estado à esquerda. Obrigatório para tons de estado sem texto óbvio. */
  icon?: ReactNode
  className?: string
  children: ReactNode
}

const accent = { ink: 'text-on-accent', soft: 'bg-accent-soft' }

/**
 * Rótulo curto de classificação (severidade, plano, ambiente). Nunca decorativo: se a
 * informação não ajuda a decidir algo, não use badge.
 */
export function Badge({ tone = 'neutral', icon, className, children }: BadgeProps) {
  const colors = tone === 'accent' ? accent : toneClasses[tone]
  return (
    <span
      className={cx(
        'inline-flex max-w-full items-center gap-1.5 rounded-xs px-2 py-0.5 text-xs leading-4 font-medium',
        colors.ink,
        colors.soft,
        className,
      )}
    >
      {icon}
      <span className="min-w-0 wrap-break-word">{children}</span>
    </span>
  )
}
