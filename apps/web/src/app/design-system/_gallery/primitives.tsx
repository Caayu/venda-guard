import type { ReactNode } from 'react'

import { cx } from '@/components/ui/cx'

/**
 * Seção da galeria com título em duas tonalidades: o título (tinta) e, na mesma linha, uma
 * continuação curta (ardósia). Só o título é o heading; a continuação é um parágrafo.
 */
export function GallerySection({
  id,
  title,
  lead,
  description,
  children,
}: {
  id: string
  title: string
  /**
   * Continuação curta do título, lida como a segunda metade da frase (duas tonalidades).
   * Recurso raro: use só onde a frase acrescenta algo.
   */
  lead?: string
  description: string
  children: ReactNode
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-titulo`}
      className="scroll-mt-6 border-t border-line pt-14 pb-20 first:border-t-0 first:pt-0"
    >
      {lead === undefined ? (
        <h2 id={`${id}-titulo`} className="text-3xl font-medium">
          {title}
        </h2>
      ) : (
        <div className="max-w-3xl font-display text-3xl font-medium text-balance">
          <h2 id={`${id}-titulo`} className="inline">
            {title}.
          </h2>{' '}
          <p className="inline text-ink-muted">{lead}</p>
        </div>
      )}
      <p className="mt-4 max-w-2xl text-md text-ink-muted">{description}</p>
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
      <h3 className="text-xl font-semibold">{title}</h3>
      {description !== undefined && (
        <p className="mt-1.5 max-w-2xl text-ink-muted">{description}</p>
      )}
      <div className="mt-5">{children}</div>
    </div>
  )
}

/**
 * Moldura de amostra. `frame="none"` para componentes que já têm a própria borda (evita
 * cartões aninhados); `frame="inverse"` para o visor azul-noite.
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
          frame === 'surface' &&
            'rounded-lg bg-surface p-5 shadow-raised ring-1 ring-line/70 sm:p-6',
          frame === 'canvas' && 'rounded-lg border border-dashed border-line-strong p-5 sm:p-6',
          frame === 'inverse' && 'rounded-lg bg-observatory p-5 text-ink sm:p-6',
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
