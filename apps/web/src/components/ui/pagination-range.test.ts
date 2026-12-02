import { describe, expect, it } from 'vitest'

import { paginationRange, type PaginationItem } from './pagination-range'

const render = (items: PaginationItem[]) =>
  items.map((item) => (item.kind === 'gap' ? '…' : String(item.page))).join(' ')

describe('paginationRange', () => {
  it('lista todas as páginas quando cabem sem lacunas', () => {
    expect(render(paginationRange(3, 5))).toBe('1 2 3 4 5')
  })

  it('mostra primeira, última, atual e vizinhas, com lacunas nos intervalos', () => {
    expect(render(paginationRange(10, 20))).toBe('1 … 9 10 11 … 20')
  })

  it('nunca usa lacuna para esconder uma única página', () => {
    expect(render(paginationRange(4, 20))).toBe('1 2 3 4 5 … 20')
    expect(render(paginationRange(17, 20))).toBe('1 … 16 17 18 19 20')
  })

  it('limita a página atual ao intervalo válido', () => {
    expect(render(paginationRange(0, 8))).toBe('1 2 … 8')
    expect(render(paginationRange(99, 8))).toBe('1 … 7 8')
  })

  it('não produz itens para total inválido', () => {
    expect(paginationRange(1, 0)).toEqual([])
    expect(paginationRange(1, 2.5)).toEqual([])
  })

  it('gera chaves únicas para as lacunas', () => {
    const gaps = paginationRange(10, 20).filter((item) => item.kind === 'gap')
    expect(new Set(gaps.map((gap) => gap.key)).size).toBe(gaps.length)
  })
})
