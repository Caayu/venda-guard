'use client'

// Client Component: abas exigem estado de seleção e navegação por setas com tabindex
// itinerante (Radix Tabs). O conteúdo de cada painel pode ser renderizado no servidor e
// chegar aqui como `ReactNode`.

import * as RadixTabs from '@radix-ui/react-tabs'
import type { ReactNode } from 'react'

import { cx } from './cx'

export interface TabItem {
  value: string
  label: string
  /** Quantidade exibida ao lado do rótulo (ex.: incidentes abertos). */
  count?: number
  content: ReactNode
}

interface TabsProps {
  /** Nome acessível do conjunto de abas. */
  label: string
  items: readonly TabItem[]
  defaultValue?: string
  className?: string
}

export function Tabs({ label, items, defaultValue, className }: TabsProps) {
  return (
    <RadixTabs.Root
      defaultValue={defaultValue ?? items[0]?.value}
      className={cx('min-w-0', className)}
    >
      <RadixTabs.List
        aria-label={label}
        className="flex max-w-full [scrollbar-width:none] gap-1 overflow-x-auto border-b border-line"
      >
        {items.map((item) => (
          <RadixTabs.Trigger
            key={item.value}
            value={item.value}
            className="relative flex h-11 shrink-0 items-center gap-2 rounded-t-sm px-3 text-sm font-medium whitespace-nowrap text-ink-muted -outline-offset-2 transition-colors duration-(--duration-fast) after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:rounded-full after:bg-transparent hover:text-ink data-[state=active]:text-ink data-[state=active]:after:bg-action sm:h-10"
          >
            {item.label}
            {item.count !== undefined && (
              <span className="rounded-xs bg-sunken px-1.5 text-xs leading-5 text-ink-muted tabular-nums">
                {item.count}
              </span>
            )}
          </RadixTabs.Trigger>
        ))}
      </RadixTabs.List>
      {items.map((item) => (
        <RadixTabs.Content
          key={item.value}
          value={item.value}
          className="pt-5 focus-visible:outline-offset-4"
        >
          {item.content}
        </RadixTabs.Content>
      ))}
    </RadixTabs.Root>
  )
}
