import type { ReactNode } from 'react'

import { cx } from '@/components/ui/cx'

export function GallerySection({
  id,
  title,
  description,
  children,
}: {
  id: string
  title: string
  description: string
  children: ReactNode
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-titulo`}
      className="scroll-mt-6 border-t border-line pt-12 pb-16 first:border-t-0 first:pt-0"
    >
      <h2 id={`${id}-titulo`} className="text-3xl font-semibold tracking-tight">
        {title}
      </h2>
      <p className="mt-3 max-w-2xl text-md text-ink-muted">{description}</p>
      <div className="mt-10 flex flex-col gap-12">{children}</div>
    </section>
  )
}

export function SubSection({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children: ReactNode
}) {
  return (
    <div className="min-w-0">
      <h3 className="text-xl font-semibold tracking-tight">{title}</h3>
      {description !== undefined && (
        <p className="mt-1.5 max-w-2xl text-ink-muted">{description}</p>
      )}
      <div className="mt-5">{children}</div>
    </div>
  )
}

/**
 * Moldura de amostra. `frame="none"` para componentes que já têm a própria borda (evita
 * cartões aninhados); `frame="inverse"` para a superfície escura.
 */
export function Specimen({
  label,
  frame = 'surface',
  className,
  children,
}: {
  label?: string
  frame?: 'surface' | 'canvas' | 'inverse' | 'none'
  className?: string
  children: ReactNode
}) {
  return (
    <figure className={cx('min-w-0', className)}>
      {label !== undefined && (
        <figcaption className="mb-2 text-sm text-ink-muted">{label}</figcaption>
      )}
      <div
        data-surface={frame === 'inverse' ? 'inverse' : undefined}
        className={cx(
          'min-w-0',
          frame === 'surface' && 'rounded-md border border-line bg-surface p-5 sm:p-6',
          frame === 'canvas' && 'rounded-md border border-dashed border-line-strong p-5 sm:p-6',
          frame === 'inverse' && 'rounded-md bg-inverse p-5 text-ink-inverse sm:p-6',
        )}
      >
        {children}
      </div>
    </figure>
  )
}

/** Marca de conteúdo fictício: aparece em toda amostra com dados de monitoramento. */
export function DemoNotice({ children }: { children?: ReactNode }) {
  return (
    <p className="rounded-sm bg-sunken px-3 py-2 text-sm text-ink-muted">
      <span className="font-medium text-ink">Dados demonstrativos.</span>{' '}
      {children ?? 'Valores fictícios, apenas para revisar a apresentação.'}
    </p>
  )
}
