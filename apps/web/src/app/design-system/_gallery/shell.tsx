import Link from 'next/link'
import type { ReactNode } from 'react'

import { cx } from '@/components/ui/cx'

import { gallerySections, type GallerySlug } from './sections'

const navItemClasses =
  'block rounded-sm px-2.5 py-2 text-sm font-medium transition-colors duration-(--duration-fast) lg:-ml-2.5'

/**
 * Navegação entre as rotas da galeria. A seção atual é marcada com `aria-current="page"` e, na
 * tela, com fundo, tinta e um traço de fluxo à esquerda (no desktop) ou abaixo (no mobile).
 */
export function GalleryNav({ current }: { current: GallerySlug | 'visao-geral' }) {
  const items = [
    { slug: 'visao-geral', label: 'Visão geral', href: '/design-system' as const },
    ...gallerySections.map((section) => ({
      slug: section.slug,
      label: section.label,
      href: `/design-system/${section.slug}` as const,
    })),
  ]
  return (
    <nav aria-label="Seções da galeria">
      <ul className="flex flex-wrap gap-1 lg:sticky lg:top-6 lg:flex-col">
        {items.map((item) => {
          const active = item.slug === current
          return (
            <li key={item.slug}>
              <Link
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cx(
                  navItemClasses,
                  'relative',
                  active
                    ? 'bg-surface text-ink shadow-control ring-1 ring-line/70'
                    : 'text-ink-muted hover:bg-hover hover:text-ink',
                )}
              >
                {item.label}
                {active && (
                  <>
                    {/* Traço de fluxo: abaixo do item no mobile, à esquerda no desktop. */}
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-2.5 -bottom-px h-0.5 rounded-full bg-flow lg:hidden"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-2 left-0 hidden w-0.5 rounded-full bg-flow-y lg:block"
                    />
                  </>
                )}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

/**
 * Moldura das rotas de seção: cabeçalho compacto (o título da página é "Design system"; a
 * seção é o h2), navegação lateral com a seção atual e o conteúdo.
 */
export function GalleryShell({ current, children }: { current: GallerySlug; children: ReactNode }) {
  return (
    <>
      <div className="border-b border-line bg-surface">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-baseline justify-between gap-x-8 gap-y-2 px-5 py-6 sm:px-8">
          <h1 className="text-xl font-medium">
            <Link href="/design-system" className="rounded-xs hover:text-ink-link">
              Design system
            </Link>
          </h1>
          <dl className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
            <div className="flex gap-1.5">
              <dt className="text-ink-muted">Versão</dt>
              <dd className="font-medium text-ink tabular-nums">v0.3.1</dd>
            </div>
            <div className="flex gap-1.5">
              <dt className="text-ink-muted">Acesso</dt>
              <dd className="font-medium text-ink">Somente interno</dd>
            </div>
          </dl>
        </div>
      </div>
      <div className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 lg:grid lg:grid-cols-[11rem_minmax(0,1fr)] lg:gap-12 lg:py-16">
        <div className="mb-10 lg:mb-0">
          <GalleryNav current={current} />
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </>
  )
}
