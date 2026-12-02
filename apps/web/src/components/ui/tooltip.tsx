'use client'

// Client Component: posicionamento colisão-aware, atraso de abertura, Escape e
// hover/foco exigem JavaScript (Radix Tooltip). O provider fica dentro do próprio componente:
// não há provider global.

import * as RadixTooltip from '@radix-ui/react-tooltip'
import type { ReactNode } from 'react'

interface TooltipProps {
  /** Texto complementar. Nunca a única fonte de uma informação essencial. */
  content: string
  side?: 'top' | 'right' | 'bottom' | 'left'
  /** Elemento focável que recebe o tooltip (ex.: IconButton). */
  children: ReactNode
}

export function Tooltip({ content, side = 'top', children }: TooltipProps) {
  return (
    <RadixTooltip.Provider delayDuration={350} skipDelayDuration={200}>
      <RadixTooltip.Root>
        <RadixTooltip.Trigger asChild>{children}</RadixTooltip.Trigger>
        <RadixTooltip.Portal>
          <RadixTooltip.Content
            side={side}
            sideOffset={6}
            collisionPadding={8}
            className="z-(--z-tooltip) max-w-64 rounded-sm bg-inverse px-2.5 py-1.5 text-sm text-ink-inverse shadow-overlay transition-opacity duration-(--duration-fast) ease-enter data-[state=closed]:opacity-0 starting:opacity-0"
          >
            {content}
          </RadixTooltip.Content>
        </RadixTooltip.Portal>
      </RadixTooltip.Root>
    </RadixTooltip.Provider>
  )
}
