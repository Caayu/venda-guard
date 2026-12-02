import type { HTMLAttributes } from 'react'

import { cx } from './cx'

type SurfaceTone = 'raised' | 'sunken' | 'inverse'
type SurfaceElement = 'div' | 'section' | 'article' | 'aside'

interface SurfaceProps extends HTMLAttributes<HTMLElement> {
  as?: SurfaceElement
  tone?: SurfaceTone
  padding?: 'none' | 'md' | 'lg'
}

const tones: Record<SurfaceTone, string> = {
  raised: 'border border-line bg-surface shadow-raised',
  sunken: 'bg-sunken',
  inverse: 'bg-inverse text-ink-inverse',
}

const paddings = { none: '', md: 'p-4 sm:p-5', lg: 'p-5 sm:p-8' }

/**
 * Área delimitada de conteúdo. Regra de composição: não aninhe uma Surface `raised` dentro de
 * outra — use divisórias (Separator) ou uma Surface `sunken` para subdividir.
 */
export function Surface({
  as: Element = 'div',
  tone = 'raised',
  padding = 'md',
  className,
  ...props
}: SurfaceProps) {
  return (
    <Element
      data-surface={tone === 'inverse' ? 'inverse' : undefined}
      className={cx('min-w-0 rounded-md', tones[tone], paddings[padding], className)}
      {...props}
    />
  )
}
