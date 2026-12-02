import { cx } from './cx'

/**
 * Espaço reservado com as dimensões do conteúdo final (evita layout shift). É sempre
 * decorativo: o contêiner que aguarda dados deve ter `aria-busy="true"` e um texto de estado.
 */
export function Skeleton({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cx(
        'block animate-pulse rounded-xs bg-hover motion-reduce:animate-none',
        className,
      )}
    />
  )
}
