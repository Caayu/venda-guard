import type { HTMLAttributes, ReactNode, TdHTMLAttributes, ThHTMLAttributes } from 'react'

import { cx } from './cx'

interface TableProps {
  /** Legenda visível ou, com `hideCaption`, apenas para leitores de tela. */
  caption: string
  hideCaption?: boolean
  className?: string
  children: ReactNode
}

/**
 * Tabela de dados. Em telas estreitas, rola na horizontal dentro da própria região — que
 * recebe foco pelo teclado e é nomeada pela legenda, para que a rolagem seja acessível.
 */
export function Table({ caption, hideCaption = false, className, children }: TableProps) {
  return (
    <div
      role="region"
      aria-label={caption}
      tabIndex={0}
      className={cx(
        'max-w-full [scrollbar-width:thin] overflow-x-auto rounded-md border border-line bg-surface',
        className,
      )}
    >
      <table className="w-full border-collapse text-left text-sm">
        <caption
          className={
            hideCaption ? 'sr-only' : 'px-4 pt-3 pb-1 text-left text-sm font-medium text-ink'
          }
        >
          {caption}
        </caption>
        {children}
      </table>
    </div>
  )
}

export function TableHead({ children }: { children: ReactNode }) {
  return <thead className="border-b border-line bg-sunken">{children}</thead>
}

export function TableBody({ children }: { children: ReactNode }) {
  return <tbody className="divide-y divide-line">{children}</tbody>
}

export function TableRow({ className, ...props }: HTMLAttributes<HTMLTableRowElement>) {
  return (
    <tr
      className={cx('transition-colors duration-(--duration-instant) hover:bg-canvas', className)}
      {...props}
    />
  )
}

interface CellAlignment {
  /** Colunas numéricas: alinhadas à direita, com algarismos tabulares. */
  numeric?: boolean
}

export function TableHeaderCell({
  numeric = false,
  className,
  scope = 'col',
  ...props
}: ThHTMLAttributes<HTMLTableCellElement> & CellAlignment) {
  return (
    <th
      scope={scope}
      className={cx(
        'px-4 py-2.5 text-xs font-medium whitespace-nowrap text-ink-muted',
        numeric && 'text-right',
        className,
      )}
      {...props}
    />
  )
}

export function TableCell({
  numeric = false,
  className,
  ...props
}: TdHTMLAttributes<HTMLTableCellElement> & CellAlignment) {
  return (
    <td
      className={cx(
        'px-4 py-3 align-top text-ink',
        numeric && 'text-right tabular-nums',
        className,
      )}
      {...props}
    />
  )
}
