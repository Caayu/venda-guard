import { describe, expect, it } from 'vitest'

import { sparklineGeometry } from './sparkline'

describe('minissérie temporal', () => {
  it('mapeia o maior valor para o topo e o menor para a base, com respiro', () => {
    const geometry = sparklineGeometry([10, 20, 15], 100, 40, 2)

    expect(geometry?.line).toBe('M0 38 L50 2 L100 20')
    expect(geometry?.last).toEqual({ x: 100, y: 20 })
  })

  it('fecha a área até a base da caixa', () => {
    expect(sparklineGeometry([1, 2], 80, 20, 0)?.area).toBe('M0 20 L80 0 L80 20 L0 20 Z')
  })

  it('desenha série constante no meio, sem dividir por zero', () => {
    expect(sparklineGeometry([5, 5, 5], 60, 30)?.line).toBe('M0 15 L30 15 L60 15')
  })

  it('não desenha nada com menos de dois pontos ou valores inválidos', () => {
    expect(sparklineGeometry([], 60, 30)).toBeNull()
    expect(sparklineGeometry([1], 60, 30)).toBeNull()
    expect(sparklineGeometry([1, Number.NaN], 60, 30)).toBeNull()
  })
})
