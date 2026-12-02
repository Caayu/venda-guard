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
import { Separator } from '@/components/ui/separator'
import { StatusIndicator } from '@/components/ui/status-indicator'
import { Surface } from '@/components/ui/surface'
import { Tabs } from '@/components/ui/tabs'

import {
  demoChecksHealthy,
  demoChecksMixed,
  demoChecksUnstable,
  demoIncidentMinor,
  demoIncidentOpen,
  demoIncidentResolved,
  demoJourneyComplete,
  demoJourneyInconclusive,
  demoJourneyInterrupted,
  demoStore,
} from './demo-data'
import { DemoNotice, GallerySection, Specimen, SubSection } from './primitives'

export function MonitoringSection() {
  return (
    <GallerySection
      id="monitoramento"
      title="Componentes de monitoramento"
      description="A personalidade do produto: a jornada como linha de percurso, o histórico como leitura de sismógrafo e incidentes descritos pela consequência para as vendas. Apresentacionais e sem lógica de negócio; todos os dados desta seção são demonstrativos."
    >
      <DemoNotice />

      <SubSection
        title="MonitoringJourney"
        description="O traço sólido mostra até onde a verificação chegou; o tracejado, o trecho não alcançado. A etapa decisiva ganha um halo. A frase acima resume o resultado em texto."
      >
        <div className="flex flex-col gap-4">
          <Specimen label="Concluída com degradação">
            <MonitoringJourney
              title="Compra com cartão"
              steps={demoJourneyComplete}
              checkedAt="2026-11-30T11:58:00.000Z"
            />
          </Specimen>
          <Specimen label="Interrompida por falha">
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
        description="Cada marca é uma verificação, da mais antiga à mais recente. A altura cresce com a gravidade: a falha é sempre a marca mais alta, mesmo sem cor. Inconclusivas ficam fora do cálculo de disponibilidade."
      >
        <div className="grid gap-4 lg:grid-cols-3">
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
        description="Severidade (forma, cor e texto), etapa afetada e consequência potencial em linguagem do lojista. Incidentes resolvidos perdem a cor de alerta."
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
        description="Número em Funnel Display com algarismos tabulares; a unidade fica em hierarquia menor. A variação traz seta e frase: a cor indica se é boa ou ruim, nunca sozinha."
      >
        <Specimen>
          <MetricGroup className="sm:grid-cols-2 xl:grid-cols-4">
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
              value={1440}
              format="count"
              context="Uma a cada 30 minutos"
              trend={{
                direction: 'flat',
                sentiment: 'neutral',
                label: 'Igual ao período anterior',
              }}
              size="lg"
            />
            <MetricDisplay
              label="Ticket médio observado"
              value={289.9}
              format="currency-brl"
              context="Produto usado na verificação"
              size="lg"
            />
          </MetricGroup>
        </Specimen>
      </SubSection>
    </GallerySection>
  )
}

/** Composição de referência: como as peças se combinam numa tela de detalhe de monitor. */
export function LayoutSection() {
  return (
    <GallerySection
      id="composicao"
      title="Composição de referência"
      description="Uma tela de detalhe de monitor montada só com os componentes acima. Mostra hierarquia, alinhamento à esquerda, ritmo vertical e o uso de uma única ação primária. Não é a tela definitiva do produto."
    >
      <DemoNotice>Tela de exemplo com dados fictícios, sem funcionamento real.</DemoNotice>
      <div className="rounded-lg border border-line bg-canvas p-4 sm:p-8">
        <Breadcrumb
          label="Trilha de navegação (composição de exemplo)"
          items={[
            { label: 'Lojas', href: '#composicao' },
            { label: demoStore, href: '#composicao' },
            { label: 'Compra com Pix' },
          ]}
        />
        <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <h3 className="text-3xl font-semibold tracking-tight">Compra com Pix</h3>
              <StatusIndicator status="failing" label="Jornada interrompida" />
            </div>
            <p className="mt-1.5 text-ink-muted">
              <span translate="no">{demoStore}</span>, verificada a cada 15 minutos.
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

        <Alert tone="danger" title="O checkout parou de responder" className="mt-6">
          O cálculo de frete retorna erro desde 16h04. Clientes não conseguem concluir a compra.
        </Alert>

        <Surface className="mt-6" padding="lg">
          <MetricGroup className="sm:grid-cols-3">
            <MetricDisplay
              label="Disponibilidade"
              value={0.9561}
              format="percent"
              context="Últimos 30 dias"
            />
            <MetricDisplay
              label="Tempo até o pagamento"
              value={4.1}
              format="seconds"
              context="Mediana"
            />
            <MetricDisplay
              label="Incidentes abertos"
              value={1}
              format="count"
              context="1 crítico"
            />
          </MetricGroup>
          <Separator className="my-6" />
          <MonitoringJourney
            title="Última verificação"
            steps={demoJourneyInterrupted}
            checkedAt="2026-11-30T11:43:00.000Z"
          />
          <Separator className="my-6" />
          <AvailabilityStrip title="Últimas 48 verificações" checks={demoChecksMixed} />
        </Surface>

        <div className="mt-8">
          <Tabs
            label="Histórico do monitor"
            items={[
              {
                value: 'abertos',
                label: 'Incidentes abertos',
                count: 1,
                content: <IncidentSummary incident={demoIncidentOpen} headingLevel="h4" />,
              },
              {
                value: 'resolvidos',
                label: 'Resolvidos',
                count: 1,
                content: <IncidentSummary incident={demoIncidentResolved} headingLevel="h4" />,
              },
            ]}
          />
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
      title="Textos longos e casos limite"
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
