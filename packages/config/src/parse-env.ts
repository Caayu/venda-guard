import type { z } from 'zod'

export type EnvSource = Readonly<Record<string, string | undefined>>

export interface EnvIssue {
  readonly variable: string
  readonly message: string
}

/**
 * Erro de configuração inválida. A mensagem lista apenas nomes de variáveis e
 * o motivo da rejeição — nunca os valores recebidos, que podem ser secrets.
 */
export class EnvValidationError extends Error {
  override readonly name = 'EnvValidationError'
  readonly scope: string
  readonly issues: readonly EnvIssue[]

  constructor(scope: string, issues: readonly EnvIssue[]) {
    const details = issues.map((issue) => `  - ${issue.variable}: ${issue.message}`).join('\n')
    super(`Configuração de ambiente inválida (${scope}):\n${details}`)
    this.scope = scope
    this.issues = issues
  }
}

/** Variáveis definidas como string vazia (`FOO=`) são tratadas como ausentes. */
function dropEmptyValues(source: EnvSource): Record<string, string> {
  const result: Record<string, string> = {}
  for (const [key, value] of Object.entries(source)) {
    if (value !== undefined && value !== '') {
      result[key] = value
    }
  }
  return result
}

function describeIssue(issue: z.core.$ZodIssue, values: Record<string, string>): EnvIssue {
  const variable = issue.path.length > 0 ? issue.path.join('.') : '(raiz)'
  const [key] = issue.path

  if (typeof key === 'string' && !(key in values)) {
    return { variable, message: 'obrigatória, mas ausente ou vazia' }
  }
  if (issue.code === 'invalid_type') {
    return { variable, message: 'tipo inválido' }
  }
  return { variable, message: issue.message }
}

/**
 * Valida variáveis de ambiente contra um schema em uma fronteira de confiança.
 * Retorna um objeto imutável somente com as chaves declaradas no schema.
 */
export function parseEnv<TSchema extends z.ZodType>(
  scope: string,
  schema: TSchema,
  source: EnvSource,
): Readonly<z.output<TSchema>> {
  const values = dropEmptyValues(source)
  const result = schema.safeParse(values)

  if (!result.success) {
    throw new EnvValidationError(
      scope,
      result.error.issues.map((issue) => describeIssue(issue, values)),
    )
  }

  return Object.freeze(result.data)
}
