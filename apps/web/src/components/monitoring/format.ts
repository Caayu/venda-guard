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

const dateFormatter = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeZone })

const dayMonthTimeFormatter = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  timeZone,
})

/** Rótulo compacto de eixo, ex.: "28/11 09:00". */
export function formatDayMonthTime(iso: string): string {
  const parts = dayMonthTimeFormatter.formatToParts(new Date(iso))
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? ''
  return `${part('day')}/${part('month')} ${part('hour')}:${part('minute')}`
}

/** Indica se dois instantes caem no mesmo dia do calendário, no fuso de exibição. */
export function isSameDisplayDay(a: string, b: string): boolean {
  return dateFormatter.format(new Date(a)) === dateFormatter.format(new Date(b))
}

/** Dia e mês, ex.: "29/11". */
export const dayMonthFormatter = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  timeZone,
})

const secondsFormatter = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 })

/** Duração de uma etapa em segundos, ex.: "1,3 s". */
export function formatSeconds(seconds: number): string {
  return `${secondsFormatter.format(seconds)} s`
}

/**
 * Duração entre dois instantes, arredondada ao minuto: "45 min", "2 h 28 min", "3 h",
 * "1 d 4 h". Abaixo de um minuto, "menos de 1 min".
 */
export function formatDuration(fromIso: string, toIso: string): string {
  const minutes = Math.round((Date.parse(toIso) - Date.parse(fromIso)) / 60_000)
  if (!Number.isFinite(minutes) || minutes < 0) throw new RangeError('intervalo inválido')
  if (minutes < 1) return 'menos de 1 min'
  const days = Math.floor(minutes / 1440)
  const hours = Math.floor((minutes % 1440) / 60)
  const rest = minutes % 60
  if (days > 0) return hours > 0 ? `${String(days)} d ${String(hours)} h` : `${String(days)} d`
  if (hours > 0) return rest > 0 ? `${String(hours)} h ${String(rest)} min` : `${String(hours)} h`
  return `${String(rest)} min`
}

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
      return { value: secondsFormatter.format(value), unit: 's' }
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
