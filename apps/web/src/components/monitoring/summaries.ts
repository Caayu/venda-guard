import type { CheckStatus } from '@/components/ui/status'

import { dayMonthFormatter } from './format'

// Regras de apresentação dos componentes de monitoramento. Não são regras de negócio: apenas
// resumem, em texto, o que os dados recebidos já dizem — para que nenhuma informação dependa
// só de forma ou cor.

export interface JourneyStep {
  id: string
  label: string
  status: CheckStatus
  /** Tempo que a etapa levou para responder, em segundos. */
  duration?: number
  /** Observação curta da etapa: mensagem observada, motivo da falha. */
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

/** Estado que resume a jornada inteira (usado na frase de resultado). */
export function journeyStatus(outcome: JourneyOutcome): CheckStatus {
  switch (outcome.kind) {
    case 'complete':
      return 'operational'
    case 'degraded':
      return 'degraded'
    case 'interrupted':
      return 'failing'
    case 'inconclusive':
      return 'inconclusive'
    case 'not-checked':
      return 'not-checked'
  }
}

/** Índice da etapa que decidiu o resultado (falha ou inconclusiva), ou -1. */
export function decisiveStepIndex(steps: readonly JourneyStep[]): number {
  return steps.findIndex((step) => step.status === 'failing' || step.status === 'inconclusive')
}

/**
 * Texto do estado de uma etapa. Depois da etapa decisiva, "não verificada" quer dizer que a
 * verificação não chegou até ali: "Não alcançada" diz isso com precisão.
 */
export function stepStatusText(steps: readonly JourneyStep[], index: number): string {
  const step = steps[index]
  if (step === undefined) return ''
  const decisive = decisiveStepIndex(steps)
  if (step.status === 'not-checked' && decisive !== -1 && index > decisive) return 'Não alcançada'
  return stepStatusLabel[step.status]
}

const stepStatusLabel: Record<CheckStatus, string> = {
  operational: 'Operacional',
  degraded: 'Com degradação',
  failing: 'Falha',
  inconclusive: 'Inconclusiva',
  'not-checked': 'Não verificada',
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

export interface FailureRun {
  /** Índice da primeira verificação com falha da sequência. */
  start: number
  /** Quantidade de falhas consecutivas. */
  length: number
}

/** Sequências de falhas consecutivas: cada uma é destacada na faixa como um incidente. */
export function failureRuns(checks: readonly CheckRecord[]): FailureRun[] {
  const runs: FailureRun[] = []
  checks.forEach((check, index) => {
    if (check.status !== 'failing') return
    const last = runs.at(-1)
    if (last !== undefined && last.start + last.length === index) last.length += 1
    else runs.push({ start: index, length: 1 })
  })
  return runs
}

export interface TimeTick {
  /** Posição na faixa, de 0 (borda esquerda) a 1 (borda direita). */
  position: number
  /** Data do dia que começa nesta verificação, ex.: "29/11". */
  label: string
  at: string
}

/**
 * Marcas de virada de dia (no fuso de exibição) ao longo da faixa. Marcas a menos de
 * `margin` das bordas são omitidas para não colidir com os horários das pontas.
 */
export function dayTicks(checks: readonly CheckRecord[], margin = 0.12): TimeTick[] {
  const ticks: TimeTick[] = []
  let previousDay: string | undefined
  checks.forEach((check, index) => {
    const day = dayMonthFormatter.format(new Date(check.at))
    if (previousDay !== undefined && day !== previousDay) {
      const position = index / checks.length
      if (position >= margin && position <= 1 - margin) {
        ticks.push({ position, label: day, at: check.at })
      }
    }
    previousDay = day
  })
  return ticks
}
