import { describe, expect, it } from 'vitest'

import {
  describeChecks,
  describeJourneyOutcome,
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
