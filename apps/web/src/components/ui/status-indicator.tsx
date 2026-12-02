import { cx } from './cx'
import { statusLabel, statusTone, toneClasses, type CheckStatus } from './status'

interface StatusGlyphProps {
  status: CheckStatus
  className?: string
}

/** Forma do estado (decorativa: o texto ao lado comunica o significado). Caixa 12 × 12. */
export function StatusGlyph({ status, className }: StatusGlyphProps) {
  const color = toneClasses[statusTone[status]].mark
  return (
    <svg
      viewBox="0 0 12 12"
      aria-hidden="true"
      className={cx('size-3 shrink-0', color, className)}
      data-status={status}
    >
      {status === 'operational' && <circle cx="6" cy="6" r="5" fill="currentColor" />}
      {status === 'degraded' && (
        <path d="M6 1.2 11.2 10.5H.8Z" fill="currentColor" strokeLinejoin="round" />
      )}
      {status === 'failing' && <path d="M6 .4 11.6 6 6 11.6.4 6Z" fill="currentColor" />}
      {status === 'inconclusive' && (
        <circle cx="6" cy="6" r="4.25" fill="none" stroke="currentColor" strokeWidth="1.75" />
      )}
      {status === 'not-checked' && (
        <path d="M2 6h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      )}
    </svg>
  )
}

interface StatusIndicatorProps {
  status: CheckStatus
  /** Substitui o rótulo padrão por um mais específico ("Lento: 4,2 s"). */
  label?: string
  className?: string
}

/** Forma + texto colorido. Use em listas, tabelas e cabeçalhos de monitor. */
export function StatusIndicator({ status, label, className }: StatusIndicatorProps) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-2 text-sm font-medium',
        toneClasses[statusTone[status]].ink,
        className,
      )}
    >
      <StatusGlyph status={status} />
      {label ?? statusLabel[status]}
    </span>
  )
}
