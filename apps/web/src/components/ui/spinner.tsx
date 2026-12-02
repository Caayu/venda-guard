import { cx } from './cx'

interface SpinnerProps {
  /** Texto anunciado por leitores de tela. `null` quando o contexto já informa (ex.: botão). */
  label?: string | null
  size?: 'sm' | 'md'
  className?: string
}

const sizes = { sm: 'size-4', md: 'size-5' }

/** Indicador de progresso indeterminado. Sob `prefers-reduced-motion`, permanece estático. */
export function Spinner({ label = 'Carregando…', size = 'md', className }: SpinnerProps) {
  const svg = (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={cx(sizes[size], 'shrink-0 animate-spin motion-reduce:animate-none', className)}
    >
      <circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" />
      <path
        d="M17.5 10A7.5 7.5 0 0 0 10 2.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )

  if (label === null) return svg
  return (
    <span role="status" className="inline-flex items-center">
      {svg}
      <span className="sr-only">{label}</span>
    </span>
  )
}
