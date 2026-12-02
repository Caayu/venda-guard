/**
 * Vocabulário de estados do VendaGuard. Cada estado tem forma, cor e texto próprios: nenhum
 * deles depende só da cor para ser entendido.
 *
 * | Estado        | Forma        | Significado                                                |
 * | ------------- | ------------ | ---------------------------------------------------------- |
 * | operational   | círculo      | A etapa respondeu como esperado.                           |
 * | degraded      | triângulo    | Concluiu, mas fora do esperado (lenta, com aviso).         |
 * | failing       | losango      | Impediu a jornada de compra.                               |
 * | inconclusive  | anel vazado  | A verificação não conseguiu concluir; não é falha da loja. |
 * | not-checked   | traço        | Etapa não alcançada ou ainda não verificada.               |
 */
export type CheckStatus = 'operational' | 'degraded' | 'failing' | 'inconclusive' | 'not-checked'

export type StatusTone = 'success' | 'warning' | 'danger' | 'inconclusive' | 'neutral'

export const statusTone: Record<CheckStatus, StatusTone> = {
  operational: 'success',
  degraded: 'warning',
  failing: 'danger',
  inconclusive: 'inconclusive',
  'not-checked': 'neutral',
}

export const statusLabel: Record<CheckStatus, string> = {
  operational: 'Operacional',
  degraded: 'Com degradação',
  failing: 'Falha',
  inconclusive: 'Inconclusivo',
  'not-checked': 'Não verificado',
}

/** Classes de cor por tom. `mark` é o indicador gráfico (≥ 3:1); `ink`, o texto (≥ 4,5:1). */
export const toneClasses: Record<StatusTone, { ink: string; mark: string; soft: string }> = {
  success: { ink: 'text-success-ink', mark: 'text-success-mark', soft: 'bg-success-soft' },
  warning: { ink: 'text-warning-ink', mark: 'text-warning-mark', soft: 'bg-warning-soft' },
  danger: { ink: 'text-danger-ink', mark: 'text-danger-mark', soft: 'bg-danger-soft' },
  inconclusive: {
    ink: 'text-inconclusive-ink',
    mark: 'text-inconclusive-mark',
    soft: 'bg-inconclusive-soft',
  },
  neutral: { ink: 'text-ink-muted', mark: 'text-line-strong', soft: 'bg-sunken' },
}
