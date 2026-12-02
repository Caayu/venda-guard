import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'

import { cx } from './cx'
import { paginationRange } from './pagination-range'

interface PaginationProps {
  page: number
  totalPages: number
  /** Endereço de cada página: a página atual fica na URL (compartilhável, funciona sem JS). */
  hrefForPage: (page: number) => string
  className?: string
}

const itemClasses =
  'inline-flex h-11 min-w-11 items-center justify-center gap-1 rounded-sm px-2 text-sm font-medium tabular-nums transition-colors duration-(--duration-fast) sm:h-9 sm:min-w-9'

function Edge({
  href,
  label,
  children,
}: {
  href: string | null
  label: string
  children: ReactNode
}) {
  if (href === null) {
    return (
      <span aria-disabled="true" className={cx(itemClasses, 'text-ink-muted opacity-50')}>
        {children}
      </span>
    )
  }
  return (
    <a href={href} aria-label={label} className={cx(itemClasses, 'text-ink hover:bg-hover')}>
      {children}
    </a>
  )
}

export function Pagination({ page, totalPages, hrefForPage, className }: PaginationProps) {
  const items = paginationRange(page, totalPages)
  if (items.length <= 1) return null

  return (
    <nav aria-label="Paginação" className={cx('flex items-center gap-1', className)}>
      <Edge href={page > 1 ? hrefForPage(page - 1) : null} label="Página anterior">
        <ChevronLeft aria-hidden="true" className="size-4" />
        <span className="max-sm:sr-only">Anterior</span>
      </Edge>
      <ol className="flex items-center gap-1">
        {items.map((item) =>
          item.kind === 'gap' ? (
            <li key={item.key} aria-hidden="true" className="px-1 text-ink-muted max-sm:hidden">
              …
            </li>
          ) : (
            <li key={item.page} className={item.page === page ? '' : 'max-sm:hidden'}>
              {item.page === page ? (
                <span
                  aria-current="page"
                  className={cx(itemClasses, 'bg-accent-soft text-on-accent')}
                >
                  <span className="sr-only">Página </span>
                  {item.page}
                  <span className="sm:sr-only"> de {totalPages}</span>
                </span>
              ) : (
                <a
                  href={hrefForPage(item.page)}
                  aria-label={`Página ${String(item.page)}`}
                  className={cx(itemClasses, 'text-ink hover:bg-hover')}
                >
                  {item.page}
                </a>
              )}
            </li>
          ),
        )}
      </ol>
      <Edge href={page < totalPages ? hrefForPage(page + 1) : null} label="Próxima página">
        <span className="max-sm:sr-only">Próxima</span>
        <ChevronRight aria-hidden="true" className="size-4" />
      </Edge>
    </nav>
  )
}
