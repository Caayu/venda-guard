import { ChevronRight } from 'lucide-react'
import Link from 'next/link'

import { buttonClasses } from '@/components/ui/button'

import { HeroIllustration } from './hero-illustration'
import { gallerySections } from './sections'
import { GalleryNav } from './shell'

/**
 * Visão geral da galeria: a abertura editorial e o índice das seções. Cada seção vive na
 * própria rota (`/design-system/<seção>`), para que nenhuma página carregue o sistema inteiro.
 */
export function GalleryOverview() {
  return (
    <>
      {/* Abertura editorial: título em duas tonalidades à esquerda; à direita, a jornada
          protegida flutuando sobre a faixa aurora. */}
      <div className="relative isolate overflow-hidden border-b border-line bg-surface">
        {/* A faixa atravessa só a metade direita: o texto fica sempre sobre o branco. */}
        <div
          aria-hidden="true"
          className="absolute inset-y-0 right-0 -z-10 w-full [mask-image:linear-gradient(to_right,transparent_35%,black_70%)] sm:w-[85%] lg:w-[70%]"
        >
          <div className="absolute inset-x-[-10%] top-[34%] h-[52%] -skew-y-[14deg] aurora-ribbon" />
        </div>
        <div className="mx-auto grid w-full max-w-7xl gap-10 px-5 pt-14 pb-16 sm:px-8 sm:pt-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)] lg:items-center lg:gap-12 lg:pb-24">
          <div className="max-w-2xl">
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
            <h1 className="mt-6 text-4xl font-medium xl:text-5xl">
              Design system do VendaGuard.{' '}
              <span className="text-ink-muted">A&nbsp;mesma voz em cada tela do produto.</span>
            </h1>
            <p className="mt-5 max-w-xl text-md text-ink-muted">
              Marca, tokens, componentes e a linguagem de monitoramento, com as regras de
              acessibilidade que valem para todos.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
              <Link href="/design-system/composicao" className={buttonClasses({ size: 'lg' })}>
                Ver a composição de referência
                <ChevronRight aria-hidden="true" />
              </Link>
              <Link
                href="/design-system/fundamentos"
                className="group inline-flex items-center gap-1 rounded-xs font-medium text-ink-link"
              >
                Fundamentos
                <ChevronRight
                  aria-hidden="true"
                  className="size-4 transition-transform duration-(--duration-fast) ease-standard group-hover:translate-x-0.5"
                />
              </Link>
            </div>
          </div>
          <div className="hidden w-full sm:flex sm:justify-end">
            <HeroIllustration />
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 lg:grid lg:grid-cols-[11rem_minmax(0,1fr)] lg:gap-12 lg:py-16">
        <div className="mb-10 lg:mb-0">
          <GalleryNav current="visao-geral" />
        </div>
        <section aria-labelledby="secoes-titulo" className="min-w-0">
          <h2 id="secoes-titulo" className="text-3xl font-medium">
            Seções
          </h2>
          <p className="mt-4 max-w-2xl text-md text-ink-muted">
            Cada seção é uma página própria, com os componentes reais e os mesmos dados
            demonstrativos.
          </p>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {gallerySections.map((section) => (
              <li key={section.slug} className="flex">
                <Link
                  href={`/design-system/${section.slug}`}
                  className="group flex w-full flex-col rounded-lg bg-surface p-5 shadow-raised ring-1 ring-line/70 transition-shadow duration-(--duration-fast) hover:shadow-floating sm:p-6"
                >
                  <span className="flex items-center justify-between gap-3 font-display text-xl font-medium text-ink">
                    {section.label}
                    <ChevronRight
                      aria-hidden="true"
                      className="size-5 shrink-0 text-ink-link transition-transform duration-(--duration-fast) ease-standard group-hover:translate-x-0.5"
                    />
                  </span>
                  <span className="mt-2 text-ink-muted">{section.summary}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  )
}
