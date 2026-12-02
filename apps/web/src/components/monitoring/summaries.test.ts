import { describe, expect, it } from 'vitest'

import {
  dayTicks,
  decisiveStepIndex,
  describeChecks,
  describeJourneyOutcome,
  failureRuns,
  journeyStatus,
  stepStatusText,
  summarizeChecks,
  summarizeJourney,
  type CheckRecord,
  type JourneyStep,
} from './summaries'

const step = (label: string, status: JourneyStep['status']): JourneyStep => ({
  id: label,
  label,
  status,
})

describe('resumo da jornada', () => {
  it('conclui quando todas as etapas estão operacionais', () => {
    const outcome = summarizeJourney([
      step('Produto', 'operational'),
      step('Carrinho', 'operational'),
    ])

    expect(describeJourneyOutcome(outcome)).toBe('Jornada concluída em todas as etapas.')
  })

  it('lista as etapas degradadas sem tratá-las como interrupção', () => {
    const outcome = summarizeJourney([
      step('Produto', 'degraded'),
      step('Carrinho', 'operational'),
      step('Checkout', 'degraded'),
    ])

    expect(outcome).toEqual({ kind: 'degraded', steps: ['Produto', 'Checkout'] })
    expect(describeJourneyOutcome(outcome)).toBe(
      'Jornada concluída, com degradação em Produto e Checkout.',
    )
  })

  it('aponta a primeira etapa que falhou, mesmo com degradação anterior', () => {
    const outcome = summarizeJourney([
      step('Produto', 'degraded'),
      step('Pagamento', 'failing'),
      step('Confirmação', 'not-checked'),
    ])

    expect(describeJourneyOutcome(outcome)).toBe('Jornada interrompida em Pagamento.')
  })

  it('distingue verificação inconclusiva de falha da loja', () => {
    const outcome = summarizeJourney([
      step('Produto', 'operational'),
      step('Checkout', 'inconclusive'),
    ])

    expect(outcome).toEqual({ kind: 'inconclusive', at: 'Checkout' })
    expect(describeJourneyOutcome(outcome)).toMatch(/^Verificação inconclusiva em Checkout/)
  })

  it('não inventa resultado para jornada sem verificação', () => {
    expect(summarizeJourney([])).toEqual({ kind: 'not-checked' })
    expect(summarizeJourney([step('Produto', 'not-checked')])).toEqual({ kind: 'not-checked' })
  })
})

const checks = (...statuses: CheckRecord['status'][]): CheckRecord[] =>
  statuses.map((status, index) => ({
    status,
    at: new Date(Date.UTC(2026, 0, 1, index)).toISOString(),
  }))

describe('resumo das verificações', () => {
  it('calcula a disponibilidade só sobre verificações conclusivas', () => {
    const summary = summarizeChecks(
      checks('operational', 'operational', 'degraded', 'failing', 'inconclusive'),
    )

    expect(summary).toMatchObject({
      total: 5,
      operational: 2,
      degraded: 1,
      failing: 1,
      inconclusive: 1,
    })
    expect(summary.availability).toBe(0.75)
  })

  it('não reporta disponibilidade sem verificação conclusiva', () => {
    expect(summarizeChecks(checks('inconclusive')).availability).toBeNull()
    expect(summarizeChecks([]).availability).toBeNull()
  })

  it('descreve as contagens em português, com singular e plural', () => {
    expect(describeChecks(summarizeChecks(checks('operational', 'operational', 'failing')))).toBe(
      '3 verificações: 2 operacionais, 0 com degradação, 1 falha e 0 inconclusivas.',
    )
    expect(describeChecks(summarizeChecks([]))).toBe('Nenhuma verificação no período.')
  })
})

describe('estado das etapas e da jornada', () => {
  const interrupted = [
    step('Produto', 'operational'),
    step('Checkout', 'failing'),
    step('Pagamento', 'not-checked'),
  ]

  it('marca a primeira etapa com falha ou inconclusiva como decisiva', () => {
    expect(decisiveStepIndex(interrupted)).toBe(1)
    expect(decisiveStepIndex([step('Produto', 'inconclusive'), step('Checkout', 'failing')])).toBe(
      0,
    )
    expect(decisiveStepIndex([step('Produto', 'degraded')])).toBe(-1)
  })

  it('chama de "Não alcançada" a etapa depois da falha, e não de "não verificada"', () => {
    expect(interrupted.map((_, index) => stepStatusText(interrupted, index))).toEqual([
      'Operacional',
      'Falha',
      'Não alcançada',
    ])
  })

  it('mantém "Não verificada" quando nada interrompeu a jornada antes da etapa', () => {
    const pending = [step('Produto', 'not-checked'), step('Checkout', 'not-checked')]

    expect(stepStatusText(pending, 0)).toBe('Não verificada')
    expect(stepStatusText(pending, 5)).toBe('')
  })

  it('resume a jornada inteira em um único estado, sem tratar inconclusiva como falha', () => {
    expect(journeyStatus(summarizeJourney(interrupted))).toBe('failing')
    expect(journeyStatus(summarizeJourney([step('Produto', 'inconclusive')]))).toBe('inconclusive')
    expect(journeyStatus(summarizeJourney([step('Produto', 'degraded')]))).toBe('degraded')
    expect(journeyStatus(summarizeJourney([step('Produto', 'operational')]))).toBe('operational')
    expect(journeyStatus(summarizeJourney([]))).toBe('not-checked')
    expect(describeJourneyOutcome(summarizeJourney([]))).toBe('Jornada ainda não verificada.')
  })
})

describe('leitura temporal da faixa', () => {
  it('agrupa falhas consecutivas e separa sequências interrompidas', () => {
    const runs = failureRuns(
      checks('failing', 'failing', 'operational', 'failing', 'inconclusive', 'failing', 'failing'),
    )

    expect(runs).toEqual([
      { start: 0, length: 2 },
      { start: 3, length: 1 },
      { start: 5, length: 2 },
    ])
  })

  it('não destaca nada quando não houve falha', () => {
    expect(failureRuns(checks('operational', 'degraded', 'inconclusive'))).toEqual([])
  })

  it('marca a virada de dia no fuso de São Paulo, na posição da primeira verificação do dia', () => {
    // 48 verificações horárias a partir de 28/11 09:00 (12:00 UTC).
    const hourly: CheckRecord[] = Array.from({ length: 48 }, (_, index) => ({
      status: 'operational',
      at: new Date(Date.UTC(2026, 10, 28, 12) + index * 3_600_000).toISOString(),
    }))

    expect(dayTicks(hourly)).toEqual([
      { position: 15 / 48, label: '29/11', at: '2026-11-29T03:00:00.000Z' },
      { position: 39 / 48, label: '30/11', at: '2026-11-30T03:00:00.000Z' },
    ])
  })

  it('omite viradas de dia coladas às bordas, onde colidiriam com os horários das pontas', () => {
    const nearEdge: CheckRecord[] = Array.from({ length: 10 }, (_, index) => ({
      status: 'operational',
      at: new Date(Date.UTC(2026, 10, 29, 2) + index * 3_600_000).toISOString(),
    }))

    // A virada (03:00 UTC = 00:00 em São Paulo) cai na 2ª de 10 verificações: 10% da largura.
    expect(dayTicks(nearEdge)).toEqual([])
    expect(dayTicks(nearEdge, 0.05)).toHaveLength(1)
  })
})
