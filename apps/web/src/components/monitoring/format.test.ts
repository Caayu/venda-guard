import { describe, expect, it } from 'vitest'

import {
  dateTimeFormatter,
  dayMonthFormatter,
  formatDayMonthTime,
  formatDuration,
  isSameDisplayDay,
  formatMetric,
  formatSeconds,
} from './format'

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

describe('durações', () => {
  it('formata o tempo de uma etapa em segundos, com uma casa decimal', () => {
    expect(formatSeconds(1.25)).toBe('1,3 s')
    expect(formatSeconds(4)).toBe('4 s')
  })

  it('resume intervalos em minutos, horas e dias, sem zeros supérfluos', () => {
    const at = (minutes: number) => new Date(Date.UTC(2026, 10, 27, 13, 12) + minutes * 60_000)
    const span = (minutes: number) => formatDuration(at(0).toISOString(), at(minutes).toISOString())

    expect(span(0.4)).toBe('menos de 1 min')
    expect(span(45)).toBe('45 min')
    expect(span(148)).toBe('2 h 28 min')
    expect(span(180)).toBe('3 h')
    expect(span(1440)).toBe('1 d')
    expect(span(1440 + 4 * 60 + 10)).toBe('1 d 4 h')
  })

  it('recusa intervalos invertidos ou datas inválidas em vez de inventar uma duração', () => {
    expect(() => formatDuration('2026-11-27T15:40:00.000Z', '2026-11-27T13:12:00.000Z')).toThrow(
      RangeError,
    )
    expect(() => formatDuration('ontem', '2026-11-27T13:12:00.000Z')).toThrow(RangeError)
  })

  it('formata dia e mês no fuso de São Paulo', () => {
    // 02:30 UTC de 30/11 ainda é 29/11 em São Paulo.
    expect(dayMonthFormatter.format(new Date('2026-11-30T02:30:00.000Z'))).toBe('29/11')
  })
})

describe('rótulos de tempo', () => {
  it('compacta dia, mês e horário para o eixo da faixa', () => {
    expect(formatDayMonthTime('2026-11-28T12:00:00.000Z')).toBe('28/11 09:00')
  })

  it('compara dias no fuso de exibição, não em UTC', () => {
    // 23:30 de 29/11 em São Paulo já é 30/11 em UTC.
    expect(isSameDisplayDay('2026-11-29T13:00:00.000Z', '2026-11-30T02:30:00.000Z')).toBe(true)
    expect(isSameDisplayDay('2026-11-29T13:00:00.000Z', '2026-11-30T03:30:00.000Z')).toBe(false)
    expect(isSameDisplayDay('2025-11-29T13:00:00.000Z', '2026-11-29T13:00:00.000Z')).toBe(false)
  })
})
