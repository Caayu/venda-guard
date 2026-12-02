import type { CheckStatus } from '@/components/ui/status'

// Regras de apresentação dos componentes de monitoramento. Não são regras de negócio: apenas
// resumem, em texto, o que os dados recebidos já dizem — para que nenhuma informação dependa
// só de forma ou cor.

export interface JourneyStep {
  id: string
  label: string
  status: CheckStatus
  /** Observação curta da etapa: tempo de resposta, mensagem observada. */
  detail?: string
}

export type JourneyOutcome =
  | { kind: 'complete' }
  | { kind: 'degraded'; steps: string[] }
  | { kind: 'interrupted'; at: string }
  | { kind: 'inconclusive'; at: string }
  | { kind: 'not-checked' }

/** Resultado da jornada: a primeira etapa que falhou ou não pôde ser verificada decide. */
export function summarizeJourney(steps: readonly JourneyStep[]): JourneyOutcome {
  for (const step of steps) {
    if (step.status === 'failing') return { kind: 'interrupted', at: step.label }
    if (step.status === 'inconclusive') return { kind: 'inconclusive', at: step.label }
  }
  if (steps.length === 0 || steps.every((step) => step.status === 'not-checked')) {
    return { kind: 'not-checked' }
  }
  const degraded = steps.filter((step) => step.status === 'degraded').map((step) => step.label)
  return degraded.length > 0 ? { kind: 'degraded', steps: degraded } : { kind: 'complete' }
}

export function describeJourneyOutcome(outcome: JourneyOutcome): string {
  switch (outcome.kind) {
    case 'complete':
      return 'Jornada concluída em todas as etapas.'
    case 'degraded':
      return `Jornada concluída, com degradação em ${listFormatter.format(outcome.steps)}.`
    case 'interrupted':
      return `Jornada interrompida em ${outcome.at}.`
    case 'inconclusive':
      return `Verificação inconclusiva em ${outcome.at}: não foi possível confirmar a etapa.`
    case 'not-checked':
      return 'Jornada ainda não verificada.'
  }
}

const listFormatter = new Intl.ListFormat('pt-BR', { style: 'long', type: 'conjunction' })

export interface CheckRecord {
  status: Exclude<CheckStatus, 'not-checked'>
  /** Momento da verificação (ISO 8601). */
  at: string
}

export interface ChecksSummary {
  total: number
  operational: number
  degraded: number
  failing: number
  inconclusive: number
  /**
   * Fração das verificações conclusivas em que a jornada foi concluída (operacional ou com
   * degradação). Verificações inconclusivas ficam fora do denominador: não provam nem falha
   * nem sucesso da loja. `null` quando não há verificação conclusiva.
   */
  availability: number | null
}

export function summarizeChecks(checks: readonly CheckRecord[]): ChecksSummary {
  const count = (status: CheckRecord['status']) =>
    checks.filter((check) => check.status === status).length
  const operational = count('operational')
  const degraded = count('degraded')
  const failing = count('failing')
  const inconclusive = count('inconclusive')
  const conclusive = operational + degraded + failing
  return {
    total: checks.length,
    operational,
    degraded,
    failing,
    inconclusive,
    availability: conclusive === 0 ? null : (operational + degraded) / conclusive,
  }
}

const plural = (count: number, singular: string, pluralForm: string) =>
  `${String(count)} ${count === 1 ? singular : pluralForm}`

/** Frase completa usada como alternativa textual da faixa de disponibilidade. */
export function describeChecks(summary: ChecksSummary): string {
  if (summary.total === 0) return 'Nenhuma verificação no período.'
  const parts = [
    plural(summary.operational, 'operacional', 'operacionais'),
    plural(summary.degraded, 'com degradação', 'com degradação'),
    plural(summary.failing, 'falha', 'falhas'),
    plural(summary.inconclusive, 'inconclusiva', 'inconclusivas'),
  ]
  return `${plural(summary.total, 'verificação', 'verificações')}: ${listFormatter.format(parts)}.`
}
