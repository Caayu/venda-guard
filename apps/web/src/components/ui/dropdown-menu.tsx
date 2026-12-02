'use client'

// Client Component: menu com navegação por setas, digitação para buscar item, Escape,
// devolução de foco e posicionamento com detecção de colisão (Radix DropdownMenu).

import * as RadixMenu from '@radix-ui/react-dropdown-menu'
import { EllipsisVertical } from 'lucide-react'
import type { ReactNode } from 'react'

import { Button } from './button'
import { cx } from './cx'
import { IconButton } from './icon-button'

export interface DropdownMenuItem {
  label: string
  icon?: ReactNode
  /** Itens de navegação são links; os demais são ações (`onSelect`). */
  href?: string
  onSelect?: () => void
  /** Ações destrutivas ficam por último, depois de um separador. */
  tone?: 'danger'
  disabled?: boolean
  separatorBefore?: boolean
}

interface DropdownMenuProps {
  /** Rótulo visível do botão ou, com `iconOnly`, seu nome acessível. */
  triggerLabel: string
  iconOnly?: boolean
  items: readonly DropdownMenuItem[]
  align?: 'start' | 'end'
}

const itemClasses =
  'flex min-h-11 cursor-pointer items-center gap-2.5 rounded-sm px-2.5 py-2 text-sm outline-none select-none sm:min-h-9 data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-accent-soft data-highlighted:outline-2 data-highlighted:-outline-offset-2 data-highlighted:outline-focus [&_svg]:size-4 [&_svg]:shrink-0'

export function DropdownMenu({
  triggerLabel,
  iconOnly = false,
  items,
  align = 'end',
}: DropdownMenuProps) {
  return (
    <RadixMenu.Root>
      <RadixMenu.Trigger asChild>
        {iconOnly ? (
          <IconButton label={triggerLabel} icon={<EllipsisVertical />} variant="secondary" />
        ) : (
          <Button variant="secondary">{triggerLabel}</Button>
        )}
      </RadixMenu.Trigger>
      <RadixMenu.Portal>
        <RadixMenu.Content
          align={align}
          sideOffset={6}
          collisionPadding={8}
          className="z-(--z-dropdown) max-h-(--radix-dropdown-menu-content-available-height) min-w-56 origin-(--radix-dropdown-menu-content-transform-origin) overflow-y-auto rounded-md border border-line bg-surface p-1 shadow-overlay data-[state=closed]:pointer-events-none data-[state=closed]:animate-pop-out data-[state=open]:animate-pop-in"
        >
          {items.map((item) => (
            <MenuEntry key={item.label} item={item} />
          ))}
        </RadixMenu.Content>
      </RadixMenu.Portal>
    </RadixMenu.Root>
  )
}

function MenuEntry({ item }: { item: DropdownMenuItem }) {
  const classes = cx(
    itemClasses,
    item.tone === 'danger'
      ? 'text-danger-ink [&_svg]:text-danger-mark'
      : 'text-ink [&_svg]:text-ink-muted',
  )
  const content = (
    <>
      {item.icon}
      <span className="min-w-0 flex-1">{item.label}</span>
    </>
  )
  return (
    <>
      {item.separatorBefore === true && <RadixMenu.Separator className="mx-1 my-1 h-px bg-line" />}
      {item.href === undefined ? (
        <RadixMenu.Item
          className={classes}
          disabled={item.disabled === true}
          {...(item.onSelect === undefined ? {} : { onSelect: item.onSelect })}
        >
          {content}
        </RadixMenu.Item>
      ) : (
        <RadixMenu.Item asChild className={classes} disabled={item.disabled === true}>
          <a href={item.href}>{content}</a>
        </RadixMenu.Item>
      )}
    </>
  )
}
