import { cx } from './cx'

interface SeparatorProps {
  orientation?: 'horizontal' | 'vertical'
  /** Separadores visuais não são anunciados; use `false` quando dividem seções de conteúdo. */
  decorative?: boolean
  className?: string
}

export function Separator({
  orientation = 'horizontal',
  decorative = true,
  className,
}: SeparatorProps) {
  return (
    <div
      role={decorative ? 'none' : 'separator'}
      aria-orientation={decorative || orientation === 'horizontal' ? undefined : 'vertical'}
      className={cx(
        'shrink-0 bg-line',
        orientation === 'horizontal' ? 'h-px w-full' : 'w-px self-stretch',
        className,
      )}
    />
  )
}
