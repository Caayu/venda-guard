// Formatação pt-BR dos valores exibidos nos componentes de monitoramento. O fuso é fixo para
// que servidor e navegador produzam o mesmo texto.

const timeZone = 'America/Sao_Paulo'

export const percentFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'percent',
  minimumFractionDigits: 1,
  maximumFractionDigits: 2,
})

export const dateTimeFormatter = new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'short',
  timeStyle: 'short',
  timeZone,
})

export const timeFormatter = new Intl.DateTimeFormat('pt-BR', { timeStyle: 'short', timeZone })

export type MetricFormat = 'percent' | 'seconds' | 'count' | 'currency-brl'

export interface FormattedMetric {
  value: string
  unit: string | undefined
}

/** Separa número e unidade para que recebam hierarquias tipográficas diferentes. */
export function formatMetric(value: number, format: MetricFormat): FormattedMetric {
  switch (format) {
    case 'percent':
      return {
        value: new Intl.NumberFormat('pt-BR', {
          minimumFractionDigits: 1,
          maximumFractionDigits: 2,
        }).format(value * 100),
        unit: '%',
      }
    case 'seconds':
      return {
        value: new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 }).format(value),
        unit: 's',
      }
    case 'count':
      return { value: new Intl.NumberFormat('pt-BR').format(value), unit: undefined }
    case 'currency-brl':
      return {
        value: new Intl.NumberFormat('pt-BR', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }).format(value),
        unit: 'R$',
      }
  }
}
