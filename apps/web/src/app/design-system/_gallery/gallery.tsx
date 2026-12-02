import { BrandSymbol } from '@/components/brand/logo'

import { ComponentsSection } from './components-section'
import { FoundationsSection } from './foundations-section'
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
      <div data-surface="inverse" className="bg-inverse text-ink-inverse">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-5 py-12 sm:px-8 sm:py-16 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <BrandSymbol tone="reverse" label={null} className="size-10" />
            <h1 className="mt-6 text-4xl font-semibold tracking-tight sm:text-5xl">
              Design system
            </h1>
            <p className="mt-4 text-md text-ink-inverse/85 sm:text-lg">
              Identidade, tokens e componentes do VendaGuard. Referência para construir qualquer
              tela do produto com a mesma voz visual.
            </p>
          </div>
          <dl className="grid shrink-0 grid-cols-2 gap-x-8 gap-y-3 text-sm md:text-right">
            <div>
              <dt className="text-ink-inverse/85">Versão</dt>
              <dd className="font-medium text-accent">v0.3.0</dd>
            </div>
            <div>
              <dt className="text-ink-inverse/85">Acesso</dt>
              <dd className="font-medium text-accent">Somente interno</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 lg:grid lg:grid-cols-[11rem_minmax(0,1fr)] lg:gap-12 lg:py-14">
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
