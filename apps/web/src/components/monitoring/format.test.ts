import { describe, expect, it } from 'vitest'

import { dateTimeFormatter, formatMetric } from './format'

describe('formatação de métricas em pt-BR', () => {
  it('separa número e unidade em percentuais, segundos e moeda', () => {
    expect(formatMetric(0.9782, 'percent')).toEqual({ value: '97,82', unit: '%' })
    expect(formatMetric(1, 'percent')).toEqual({ value: '100,0', unit: '%' })
    expect(formatMetric(3.45, 'seconds')).toEqual({ value: '3,5', unit: 's' })
    expect(formatMetric(289.9, 'currency-brl')).toEqual({ value: '289,90', unit: 'R$' })
  })

  it('usa separador de milhar em contagens, sem unidade', () => {
    expect(formatMetric(1440, 'count')).toEqual({ value: '1.440', unit: undefined })
  })

  it('formata datas no fuso de São Paulo, igual no servidor e no navegador', () => {
    expect(dateTimeFormatter.format(new Date('2026-11-29T19:04:00.000Z'))).toBe('29/11/2026, 16:04')
  })
})
