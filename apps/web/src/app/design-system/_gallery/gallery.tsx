import { ChevronRight } from 'lucide-react'

import { buttonClasses } from '@/components/ui/button'

import { ComponentsSection } from './components-section'
import { FoundationsSection } from './foundations-section'
import { HeroIllustration } from './hero-illustration'
import { IdentitySection } from './identity-section'
import { LayoutSection, MonitoringSection, StressSection } from './monitoring-section'

const sections = [
  { id: 'identidade', label: 'Identidade' },
  { id: 'fundamentos', label: 'Fundamentos' },
  { id: 'componentes', label: 'Componentes' },
  { id: 'monitoramento', label: 'Monitoramento' },
  { id: 'composicao', label: 'Composição' },
  { id: 'textos-longos', label: 'Textos longos' },
]

export function Gallery() {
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
              <a href="#composicao" className={buttonClasses({ size: 'lg' })}>
                Ver a composição de referência
                <ChevronRight aria-hidden="true" />
              </a>
              <a
                href="#fundamentos"
                className="group inline-flex items-center gap-1 rounded-xs font-medium text-ink-link"
              >
                Fundamentos
                <ChevronRight
                  aria-hidden="true"
                  className="size-4 transition-transform duration-(--duration-fast) ease-standard group-hover:translate-x-0.5"
                />
              </a>
            </div>
          </div>
          <div className="hidden w-full sm:flex sm:justify-end">
            <HeroIllustration />
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 lg:grid lg:grid-cols-[11rem_minmax(0,1fr)] lg:gap-12 lg:py-16">
        <nav aria-label="Seções da galeria" className="mb-10 lg:mb-0">
          <ul className="flex flex-wrap gap-x-1 gap-y-1 lg:sticky lg:top-6 lg:flex-col">
            {sections.map((section) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="block rounded-sm px-2.5 py-2 text-sm font-medium text-ink-muted transition-colors duration-(--duration-fast) hover:bg-hover hover:text-ink lg:-ml-2.5"
                >
                  {section.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="min-w-0">
          <IdentitySection />
          <FoundationsSection />
          <ComponentsSection />
          <MonitoringSection />
          <LayoutSection />
          <StressSection />
        </div>
      </div>
    </>
  )
}
