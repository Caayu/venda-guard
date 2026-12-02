import { FileSearch, Pause, RefreshCw } from 'lucide-react'

import { AvailabilityStrip } from '@/components/monitoring/availability-strip'
import { IncidentSummary } from '@/components/monitoring/incident-summary'
import { MetricDisplay } from '@/components/monitoring/metric-display'
import { MonitoringJourney } from '@/components/monitoring/monitoring-journey'
import { Breadcrumb } from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { DropdownMenu } from '@/components/ui/dropdown-menu'
import { Surface } from '@/components/ui/surface'
import { Tabs } from '@/components/ui/tabs'

import {
  demoAvailabilitySeries,
  demoChecksIncident,
  demoIncidentOpen,
  demoIncidentResolved,
  demoJourneyInterrupted,
  demoLastCheck,
  demoPaymentTimeSeries,
  demoStore,
} from './demo-data'
import { DemoNotice, GallerySection } from './primitives'

/**
 * Composição de referência: como as peças se combinam numa tela de detalhe de monitor. O
 * estado da jornada vive no visor (superfície institucional); leituras, histórico e incidentes
 * ficam em papel. Todos os números contam a mesma história (ver demoChecksIncident).
 */
export function CompositionSection() {
  return (
    <GallerySection
      id="composicao"
      title="Composição de referência"
      lead="Uma tela de monitor, montada só com o sistema."
      description="Uma tela de detalhe de monitor montada só com os componentes desta galeria: o estado vive no visor noturno; leituras, histórico e incidentes ficam nas superfícies claras, com uma única ação primária. Não é a tela definitiva do produto."
    >
      <DemoNotice>Tela de exemplo com dados fictícios, sem funcionamento real.</DemoNotice>
      {/* A janela do produto flutua sobre a faixa aurora, com margem para a faixa aparecer. */}
      <div className="relative isolate px-2 pt-12 sm:px-6 sm:pt-16 lg:px-10">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 -z-10 h-[24rem] -skew-y-[4deg] rounded-xl aurora-ribbon"
        />
        <div className="overflow-hidden rounded-xl bg-canvas shadow-floating ring-1 ring-line/60">
          <div
            aria-hidden="true"
            className="flex items-center gap-4 border-b border-line bg-surface px-4 py-2.5"
          >
            <span className="flex gap-1.5">
              <span className="size-2.5 rounded-full bg-hover" />
              <span className="size-2.5 rounded-full bg-hover" />
              <span className="size-2.5 rounded-full bg-hover" />
            </span>
            <span className="min-w-0 flex-1 truncate rounded-full bg-sunken px-3 py-1 text-center text-xs text-ink-muted">
              app.vendaguard.example/lojas/loja-demonstracao/compra-com-pix
            </span>
            <span className="hidden w-12 sm:block" />
          </div>
          <div className="p-4 sm:p-8">
            <Breadcrumb
              label="Trilha de navegação (composição de exemplo)"
              items={[
                { label: 'Lojas', href: '#composicao' },
                { label: demoStore, href: '#composicao' },
                { label: 'Compra com Pix' },
              ]}
            />
            <div className="mt-3 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div className="min-w-0">
                <h3 className="text-3xl font-medium sm:text-4xl">Compra com Pix</h3>
                <p className="mt-2 text-ink-muted">
                  <span translate="no">{demoStore}</span>, verificada a cada hora.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
                <Button icon={<RefreshCw />} className="w-full sm:w-auto">
                  Verificar agora
                </Button>
                <Dialog
                  triggerLabel="Pausar"
                  triggerIcon={<Pause />}
                  title="Pausar este monitor?"
                  description="Nenhuma verificação será feita até você retomar."
                  footer={
                    <>
                      <Button type="submit" value="cancelar" variant="secondary" autoFocus>
                        Continuar monitorando
                      </Button>
                      <Button type="submit" value="pausar">
                        Pausar monitor
                      </Button>
                    </>
                  }
                />
                <DropdownMenu
                  iconOnly
                  triggerLabel="Mais ações do monitor"
                  items={[{ label: 'Editar jornada' }, { label: 'Duplicar monitor' }]}
                />
              </div>
            </div>

            <Surface padding="none" className="mt-7 overflow-hidden rounded-lg">
              <div
                data-surface="inverse"
                className="bg-observatory px-5 py-6 text-ink sm:px-8 sm:py-7"
              >
                <MonitoringJourney
                  title="Última verificação"
                  headingLevel="h4"
                  steps={demoJourneyInterrupted}
                  checkedAt={demoLastCheck}
                  note={
                    <>
                      Falhou nas 4 últimas verificações, desde 30/11 às 05:00. Se o erro também
                      ocorre para clientes, compras com Pix não são concluídas.
                    </>
                  }
                />
              </div>
              {/* Leituras em poço rebaixado; o fundo `bg-line` aparece nos vãos de 1 px como divisória. */}
              <dl className="grid grid-cols-2 gap-px border-b border-line bg-line lg:grid-cols-3">
                <MetricDisplay
                  className="bg-sunken px-5 py-5 sm:px-8"
                  label="Disponibilidade em 30 dias"
                  value={0.9786}
                  format="percent"
                  context="Todas as verificações conclusivas"
                  series={demoAvailabilitySeries}
                />
                <MetricDisplay
                  className="bg-sunken px-5 py-5 sm:px-8"
                  label="Tempo até o pagamento"
                  value={4.1}
                  format="seconds"
                  context="Mediana, últimos 30 dias"
                  series={demoPaymentTimeSeries}
                />
                <MetricDisplay
                  className="col-span-2 bg-sunken px-5 py-5 sm:px-8 lg:col-span-1"
                  label="Incidentes abertos"
                  value={1}
                  format="count"
                  context="Crítico, desde 05:00"
                />
              </dl>
              <div className="px-5 py-6 sm:px-8">
                <AvailabilityStrip
                  title="Últimas 48 horas, uma verificação por hora"
                  checks={demoChecksIncident}
                />
              </div>
            </Surface>

            <section aria-labelledby="composicao-incidentes" className="mt-10">
              <h4 id="composicao-incidentes" className="text-xl font-semibold">
                Incidentes
              </h4>
              <Tabs
                label="Incidentes do monitor"
                urlParam="incidentes"
                className="mt-2"
                items={[
                  {
                    value: 'abertos',
                    label: 'Em aberto',
                    count: 1,
                    content: (
                      <IncidentSummary
                        incident={demoIncidentOpen}
                        headingLevel="h5"
                        action={
                          <Button size="sm" variant="secondary" icon={<FileSearch />}>
                            Ver evidências
                          </Button>
                        }
                      />
                    ),
                  },
                  {
                    value: 'resolvidos',
                    label: 'Resolvidos',
                    count: 1,
                    content: <IncidentSummary incident={demoIncidentResolved} headingLevel="h5" />,
                  },
                ]}
              />
            </section>
          </div>
        </div>
      </div>
    </GallerySection>
  )
}
