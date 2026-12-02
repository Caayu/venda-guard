import { FileSearch, Pause, RefreshCw } from 'lucide-react'

import { AvailabilityStrip } from '@/components/monitoring/availability-strip'
import { IncidentSummary } from '@/components/monitoring/incident-summary'
import { MetricDisplay, MetricGroup } from '@/components/monitoring/metric-display'
import { MonitoringJourney } from '@/components/monitoring/monitoring-journey'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Breadcrumb } from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { DropdownMenu } from '@/components/ui/dropdown-menu'
import { Surface } from '@/components/ui/surface'
import { Tabs } from '@/components/ui/tabs'

import {
  demoAvailabilitySeries,
  demoChecksHealthy,
  demoChecksIncident,
  demoChecksMixed,
  demoChecksUnstable,
  demoIncidentMinor,
  demoIncidentOpen,
  demoIncidentResolved,
  demoJourneyComplete,
  demoJourneyInconclusive,
  demoJourneyInterrupted,
  demoLastCheck,
  demoPaymentTimeSeries,
  demoStore,
} from './demo-data'
import { DemoNotice, GallerySection, Specimen, SubSection } from './primitives'

export function MonitoringSection() {
  return (
    <GallerySection
      id="monitoramento"
      title="Monitoramento"
      description="A jornada como linha de percurso, iluminada até onde a verificação chegou; o histórico como leitura de sismógrafo; incidentes descritos pela consequência para as vendas. Apresentacionais e sem lógica de negócio; todos os dados desta seção são demonstrativos."
    >
      <DemoNotice />

      <SubSection
        title="MonitoringJourney"
        description="O traço sólido mostra até onde a verificação chegou; o tracejado, o trecho que ela não alcançou. A estação que decidiu o resultado é maior, tem halo e traz o motivo logo abaixo. A frase de resultado diz tudo isso em texto."
      >
        <div className="flex flex-col gap-4">
          <Specimen label="Concluída com degradação">
            <MonitoringJourney
              title="Compra com cartão"
              steps={demoJourneyComplete}
              checkedAt="2026-11-30T11:58:00.000Z"
            />
          </Specimen>
          <Specimen
            label="Interrompida por falha, no visor de estado (superfície inverse)"
            frame="inverse"
          >
            <MonitoringJourney
              title="Compra com Pix"
              steps={demoJourneyInterrupted}
              checkedAt="2026-11-30T11:43:00.000Z"
            />
          </Specimen>
          <Specimen label="Inconclusiva (não é falha da loja)">
            <MonitoringJourney
              title="Compra com boleto"
              steps={demoJourneyInconclusive}
              checkedAt="2026-11-30T11:28:00.000Z"
            />
          </Specimen>
        </div>
      </SubSection>

      <SubSection
        title="AvailabilityStrip"
        description="Cada marca é uma verificação, da mais antiga à mais recente. A altura cresce com a gravidade: a falha é sempre a marca mais alta, mesmo sem cor, e cada sequência de falhas ganha um bloco de fundo. Inconclusivas são vazadas e ficam fora do cálculo de disponibilidade."
      >
        <div className="flex flex-col gap-4">
          <Specimen label="Estável">
            <AvailabilityStrip title="Últimas 48 verificações" checks={demoChecksHealthy} />
          </Specimen>
          <Specimen label="Com incidente">
            <AvailabilityStrip title="Últimas 48 verificações" checks={demoChecksMixed} />
          </Specimen>
          <Specimen label="Instável">
            <AvailabilityStrip title="Últimas 48 verificações" checks={demoChecksUnstable} />
          </Specimen>
        </div>
      </SubSection>

      <SubSection
        title="IncidentSummary"
        description="A severidade (histórica) e o estado (atual) usam vocabulários diferentes: forma e cor para a severidade, rótulo com contorno para o estado. A consequência é sempre potencial: o incidente vem de verificações sintéticas, não de compras de clientes."
      >
        <div className="grid gap-4 lg:grid-cols-2">
          <IncidentSummary
            incident={demoIncidentOpen}
            action={
              <Button size="sm" variant="secondary" icon={<FileSearch />}>
                Ver evidências
              </Button>
            }
          />
          <IncidentSummary incident={demoIncidentResolved} />
          <IncidentSummary incident={demoIncidentMinor} className="lg:col-span-2" />
        </div>
      </SubSection>

      <SubSection
        title="MetricDisplay"
        description="Número em Funnel Display com algarismos tabulares; a unidade fica menor, sem peso, na mesma linha de base. A variação traz seta e frase: a cor indica se é boa ou ruim, nunca sozinha. Só entram métricas que o monitoramento realmente mede."
      >
        <Specimen>
          <MetricGroup className="gap-y-8 sm:grid-cols-2">
            <MetricDisplay
              label="Disponibilidade da jornada"
              value={0.9782}
              format="percent"
              context="Últimos 30 dias"
              trend={{
                direction: 'down',
                sentiment: 'negative',
                label: '0,6 ponto abaixo do período anterior',
              }}
              size="lg"
            />
            <MetricDisplay
              label="Tempo até o pagamento"
              value={3.4}
              format="seconds"
              context="Mediana das verificações concluídas"
              trend={{ direction: 'down', sentiment: 'positive', label: '0,8 s mais rápido' }}
              size="lg"
            />
            <MetricDisplay
              label="Verificações realizadas"
              value={720}
              format="count"
              context="Uma por hora, últimos 30 dias"
              trend={{
                direction: 'flat',
                sentiment: 'neutral',
                label: 'Igual ao período anterior',
              }}
              size="lg"
            />
            <MetricDisplay
              label="Preço no carrinho de teste"
              value={289.9}
              format="currency-brl"
              context="Produto usado na verificação, conferido a cada execução"
              size="lg"
            />
          </MetricGroup>
        </Specimen>
      </SubSection>
    </GallerySection>
  )
}

/**
 * Composição de referência: como as peças se combinam numa tela de detalhe de monitor. O
 * estado da jornada vive no visor (superfície institucional); leituras, histórico e incidentes
 * ficam em papel. Todos os números contam a mesma história (ver demoChecksIncident).
 */
export function LayoutSection() {
  return (
    <GallerySection
      id="composicao"
      title="Composição de referência"
      lead="Uma tela de monitor, montada só com o sistema."
      description="Uma tela de detalhe de monitor montada só com os componentes acima: o estado vive no visor noturno; leituras, histórico e incidentes ficam nas superfícies claras, com uma única ação primária. Não é a tela definitiva do produto."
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

/** Textos longos em português: o layout precisa aguentar sem cortar nem transbordar. */
export function StressSection() {
  return (
    <GallerySection
      id="textos-longos"
      title="Textos longos"
      description="Rótulos, nomes de loja e mensagens longas em português. Nada pode ser cortado nem transbordar a 320 px ou com zoom de 200%."
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <Specimen label="Ações e rótulos longos">
          <div className="flex flex-col items-start gap-3">
            <Button icon={<RefreshCw />}>
              Reenviar o relatório de disponibilidade para todos os responsáveis da loja
            </Button>
            <Badge tone="warning">
              Verificação com degradação persistente nas últimas vinte e quatro horas
            </Badge>
            <Breadcrumb
              label="Trilha de navegação (texto longo)"
              items={[
                { label: 'Lojas', href: '#textos-longos' },
                {
                  label: 'distribuidora-de-materiais-de-construcao-e-acabamento.example',
                  href: '#textos-longos',
                },
                { label: 'Compra com cartão de crédito parcelado em até doze vezes' },
              ]}
            />
          </div>
        </Specimen>
        <Specimen label="Mensagens longas">
          <Alert
            tone="danger"
            title="A finalização da compra retornou erro de comunicação com o intermediador de pagamentos"
          >
            Desde a última atualização do tema, o botão de confirmação não envia o formulário em
            navegadores móveis. Revise as alterações recentes no arquivo de checkout.
          </Alert>
        </Specimen>
      </div>
    </GallerySection>
  )
}
