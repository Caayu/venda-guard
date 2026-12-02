import type { ReactNode } from 'react'

import { cx } from './cx'

interface AccordionItem {
  id: string
  title: string
  content: ReactNode
  defaultOpen?: boolean
}

interface AccordionProps {
  items: readonly AccordionItem[]
  /**
   * Quando definido, abrir um item fecha os demais (atributo `name` de <details>). Sem ele,
   * vários itens podem ficar abertos.
   */
  exclusiveName?: string
  className?: string
}

/**
 * Seções recolhíveis com <details>/<summary> nativos: teclado (Enter/Espaço), leitores de tela
 * e busca na página funcionam sem JavaScript.
 */
export function Accordion({ items, exclusiveName, className }: AccordionProps) {
  return (
    <div className={cx('divide-y divide-line border-y border-line', className)}>
      {items.map((item) => (
        <details key={item.id} name={exclusiveName} open={item.defaultOpen} className="group">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-3 font-medium text-ink transition-colors duration-(--duration-fast) hover:text-ink-link [&::-webkit-details-marker]:hidden">
            <span className="min-w-0">{item.title}</span>
            <svg
              viewBox="0 0 16 16"
              aria-hidden="true"
              className="size-4 shrink-0 text-ink-muted transition-transform duration-(--duration-base) ease-standard group-open:rotate-180"
            >
              <path
                d="m4 6 4 4 4-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </summary>
          <div className="pb-4 text-ink-muted">{item.content}</div>
        </details>
      ))}
    </div>
  )
}
