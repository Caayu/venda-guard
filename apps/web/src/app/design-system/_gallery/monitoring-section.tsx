import { FileSearch } from 'lucide-react'

import { AvailabilityStrip } from '@/components/monitoring/availability-strip'
import { IncidentSummary } from '@/components/monitoring/incident-summary'
import { MetricDisplay, MetricGroup } from '@/components/monitoring/metric-display'
import { MonitoringJourney } from '@/components/monitoring/monitoring-journey'
import { Button } from '@/components/ui/button'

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
