import type { ComponentPropsWithRef, ReactNode } from 'react'

import { cx } from './cx'

type IconButtonVariant = 'secondary' | 'ghost'

export interface IconButtonProps extends Omit<
  ComponentPropsWithRef<'button'>,
  'aria-label' | 'children'
> {
  /** Nome acessível obrigatório: o botão não tem texto visível. */
  label: string
  icon: ReactNode
  variant?: IconButtonVariant
  size?: 'sm' | 'md'
}

const variants: Record<IconButtonVariant, string> = {
  secondary:
    'border border-line bg-surface text-ink shadow-control hover:border-line-strong hover:bg-canvas',
  ghost: 'text-ink-muted hover:bg-hover hover:text-ink',
}

// `md`: 44 px no toque, 36 px com ponteiro fino. `sm`: 32 px (acima do mínimo de 24 px).
const sizes = {
  sm: 'size-8 [&_svg]:size-4',
  md: 'size-11 sm:size-9 [&_svg]:size-4.5',
}

export function IconButton({
  label,
  icon,
  variant = 'ghost',
  size = 'md',
  className,
  type = 'button',
  ...props
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      className={cx(
        'inline-flex shrink-0 items-center justify-center rounded-sm transition-[background-color,color] duration-(--duration-fast) ease-standard disabled:pointer-events-none disabled:opacity-50 [&_svg]:shrink-0',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {icon}
    </button>
  )
}
