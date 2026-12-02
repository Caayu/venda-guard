import type { ComponentPropsWithRef, ReactNode } from 'react'

import { cx } from './cx'
import { Spinner } from './spinner'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

const base =
  'relative inline-flex max-w-full items-center justify-center gap-2 rounded-sm text-center leading-tight font-medium select-none transition-[background-color,border-color,color,box-shadow,translate] duration-(--duration-fast) ease-standard active:translate-y-px disabled:pointer-events-none not-aria-busy:disabled:opacity-50 aria-busy:cursor-progress [&_svg]:shrink-0'

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-action text-on-action shadow-action hover:bg-action-hover',
  secondary:
    'border border-line bg-surface text-ink shadow-control hover:border-line-strong hover:bg-canvas',
  ghost: 'text-ink-muted hover:bg-hover hover:text-ink',
  danger: 'bg-danger-mark text-on-action shadow-edge hover:bg-danger-ink',
}

// Alturas mínimas (o texto pode quebrar em telas estreitas). `md` tem 44 px em telas pequenas (alvo de toque confortável) e 40 px a partir de `sm`.
const sizes: Record<ButtonSize, string> = {
  sm: 'min-h-8 px-3 py-1.5 text-sm [&_svg]:size-4',
  md: 'min-h-11 px-4 py-2 text-base sm:min-h-10 [&_svg]:size-4.5',
  lg: 'min-h-12 px-5 py-2.5 text-md [&_svg]:size-5',
}

export function buttonClasses({
  variant = 'primary',
  size = 'md',
  className,
}: {
  variant?: ButtonVariant | undefined
  size?: ButtonSize | undefined
  className?: string | undefined
}): string {
  return cx(base, variants[variant], sizes[size], className)
}

export interface ButtonProps extends ComponentPropsWithRef<'button'> {
  variant?: ButtonVariant
  size?: ButtonSize
  /** Ícone à esquerda do texto (decorativo). */
  icon?: ReactNode
  /** Desabilita o botão e mostra o progresso. */
  loading?: boolean
  /** Texto exibido durante o carregamento, terminado em reticências: "Salvando…". */
  loadingText?: string
}

export function Button({
  variant,
  size,
  icon,
  loading = false,
  loadingText,
  className,
  children,
  disabled,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClasses({ variant, size, className })}
      disabled={disabled === true || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <Spinner label={null} size="sm" /> : icon}
      {loading && loadingText !== undefined ? loadingText : children}
    </button>
  )
}
