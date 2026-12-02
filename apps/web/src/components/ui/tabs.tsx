'use client'

// Client Component: abas exigem estado de seleção e navegação por setas com tabindex
// itinerante (Radix Tabs). O conteúdo de cada painel pode ser renderizado no servidor e
// chegar aqui como `ReactNode`.
//
// Dois modos:
// - local (padrão): a aba escolhida vive só na tela — para alternâncias que não são
//   navegação (ex.: detalhes dentro de um cartão).
// - `urlParam`: a aba é um parâmetro da URL (`?incidentes=resolvidos`). Acesso direto,
//   atualização da página, Voltar e Avançar funcionam; os demais parâmetros e o fragmento
//   são preservados; valores desconhecidos caem na aba padrão. Use quando a aba é uma visão
//   que alguém pode querer compartilhar ou reabrir.

import * as RadixTabs from '@radix-ui/react-tabs'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState, type ReactNode } from 'react'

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
  /**
   * Sincroniza a aba com este parâmetro da URL. Em rotas pré-renderizadas, envolva o
   * componente em `<Suspense>` (exigência do `useSearchParams`).
   */
  urlParam?: string
  className?: string
}

export function Tabs({ urlParam, ...props }: TabsProps) {
  return urlParam === undefined ? <LocalTabs {...props} /> : <UrlTabs param={urlParam} {...props} />
}

type ViewProps = Omit<TabsProps, 'urlParam'>

function LocalTabs({ items, defaultValue, ...props }: ViewProps) {
  const [value, setValue] = useState(() => resolveValue(items, defaultValue))
  return <TabsView items={items} value={value} onValueChange={setValue} {...props} />
}

function UrlTabs({ param, items, defaultValue, ...props }: ViewProps & { param: string }) {
  const searchParams = useSearchParams()
  const fallback = resolveValue(items, defaultValue)
  const value = resolveValue(items, searchParams.get(param), fallback)

  function select(next: string) {
    // Lê a URL no momento do clique: preserva parâmetros e fragmento atuais.
    const params = new URLSearchParams(window.location.search)
    if (next === fallback) params.delete(param)
    else params.set(param, next)
    const query = params.toString()
    const search = query === '' ? '' : `?${query}`
    // Um clique ativa a aba duas vezes (pressionar e receber o foco): sem esta checagem, o
    // histórico ganharia uma entrada repetida e o primeiro Voltar pareceria não funcionar.
    if (search === window.location.search) return
    window.history.pushState(
      null,
      '',
      `${window.location.pathname}${search}${window.location.hash}`,
    )
  }

  return <TabsView items={items} value={value} onValueChange={select} {...props} />
}

/** O primeiro candidato que corresponde a uma aba; sem nenhum, a primeira aba. */
function resolveValue(
  items: readonly TabItem[],
  ...candidates: readonly (string | null | undefined)[]
): string {
  for (const candidate of candidates) {
    if (
      candidate !== null &&
      candidate !== undefined &&
      items.some((item) => item.value === candidate)
    ) {
      return candidate
    }
  }
  return items[0]?.value ?? ''
}

interface TabsViewProps extends Omit<ViewProps, 'defaultValue'> {
  value: string
  onValueChange: (value: string) => void
}

function TabsView({ label, items, value, onValueChange, className }: TabsViewProps) {
  const frameRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  // Indicador de abas fora da área visível. O estado vai para atributos `data-*` do contêiner
  // (sem re-render a cada evento de rolagem); o CSS desenha o esmaecimento e as setas.
  useEffect(() => {
    const frame = frameRef.current
    const list = listRef.current
    if (frame === null || list === null) return
    const update = () => {
      const max = list.scrollWidth - list.clientWidth
      frame.toggleAttribute('data-overflow-start', list.scrollLeft > 1)
      frame.toggleAttribute('data-overflow-end', list.scrollLeft < max - 1)
    }
    update()
    list.addEventListener('scroll', update, { passive: true })
    const observer = new ResizeObserver(update)
    observer.observe(list)
    return () => {
      list.removeEventListener('scroll', update)
      observer.disconnect()
    }
  }, [])

  // A aba ativa fica sempre visível: acesso direto pela URL, Voltar/Avançar e teclado. Rola só
  // a lista (scrollIntoView também rolaria a página).
  useEffect(() => {
    const list = listRef.current
    if (list === null) return
    const active = list.querySelector<HTMLElement>('[role="tab"][data-state="active"]')
    if (active === null) return
    const bounds = list.getBoundingClientRect()
    const tab = active.getBoundingClientRect()
    const margin = 40
    if (tab.left < bounds.left) list.scrollLeft -= bounds.left - tab.left + margin
    else if (tab.right > bounds.right) list.scrollLeft += tab.right - bounds.right + margin
  }, [value])

  return (
    <RadixTabs.Root
      value={value}
      onValueChange={onValueChange}
      className={cx('min-w-0', className)}
    >
      <div
        ref={frameRef}
        className="group/tabs relative data-overflow-end:[--fade-end:2.5rem] data-overflow-start:[--fade-start:2.5rem]"
      >
        <RadixTabs.List
          ref={listRef}
          aria-label={label}
          className="flex max-w-full [scrollbar-width:none] gap-1 overflow-x-auto overscroll-x-contain border-b border-line scroll-fade-x [&::-webkit-scrollbar]:hidden"
        >
          {items.map((item) => (
            <RadixTabs.Trigger
              key={item.value}
              value={item.value}
              className="relative flex h-11 shrink-0 items-center gap-2 rounded-t-sm px-3 text-sm font-medium whitespace-nowrap text-ink-muted -outline-offset-2 transition-colors duration-(--duration-fast) after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:rounded-full after:bg-transparent after:transition-colors after:duration-(--duration-fast) hover:text-ink hover:after:bg-line-strong data-[state=active]:text-ink data-[state=active]:after:bg-action sm:h-10"
            >
              {item.label}
              {item.count !== undefined && (
                <span className="rounded-full bg-sunken px-2 text-xs leading-5 text-ink-muted tabular-nums in-data-[state=active]:bg-accent-soft in-data-[state=active]:text-on-accent">
                  {item.count}
                </span>
              )}
            </RadixTabs.Trigger>
          ))}
        </RadixTabs.List>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 flex h-11 items-center text-ink-muted opacity-0 transition-opacity duration-(--duration-fast) group-data-overflow-start/tabs:opacity-100 sm:h-10"
        >
          <ChevronLeft className="size-4" />
        </span>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-0 flex h-11 items-center text-ink-muted opacity-0 transition-opacity duration-(--duration-fast) group-data-overflow-end/tabs:opacity-100 sm:h-10"
        >
          <ChevronRight className="size-4" />
        </span>
      </div>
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
