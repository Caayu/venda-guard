import { cx } from './cx'

interface BreadcrumbItem {
  label: string
  /** Ausente no último item (a página atual). */
  href?: string
}

interface BreadcrumbProps {
  items: readonly BreadcrumbItem[]
  /** Nome do landmark. Mude-o só se houver mais de uma trilha na página. */
  label?: string
  className?: string
}

export function Breadcrumb({ items, label = 'Trilha de navegação', className }: BreadcrumbProps) {
  return (
    <nav aria-label={label} className={cx('min-w-0', className)}>
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm text-ink-muted">
        {items.map((item, index) => {
          const isCurrent = index === items.length - 1
          return (
            <li
              key={`${item.label}-${String(index)}`}
              className="flex min-w-0 items-center gap-1.5"
            >
              {index > 0 && (
                <span aria-hidden="true" className="text-line-strong">
                  /
                </span>
              )}
              {isCurrent || item.href === undefined ? (
                <span
                  aria-current={isCurrent ? 'page' : undefined}
                  className="min-w-0 break-words text-ink"
                >
                  {item.label}
                </span>
              ) : (
                <a
                  href={item.href}
                  className="-mx-1 min-w-0 rounded-xs px-1 py-0.5 break-words underline-offset-4 hover:text-ink hover:underline"
                >
                  {item.label}
                </a>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
