export type PaginationItem = { kind: 'page'; page: number } | { kind: 'gap'; key: string }

/**
 * Páginas exibidas na paginação: sempre a primeira, a última, a atual e `siblings` vizinhas
 * de cada lado; intervalos omitidos viram um marcador de lacuna. Uma lacuna nunca esconde uma
 * única página (nesse caso, a própria página é exibida).
 */
export function paginationRange(current: number, total: number, siblings = 1): PaginationItem[] {
  if (!Number.isInteger(total) || total < 1) return []
  const page = Math.min(Math.max(1, Math.trunc(current)), total)

  const start = Math.max(1, page - siblings)
  const end = Math.min(total, page + siblings)
  const pages = new Set<number>([1, total])
  for (let value = start; value <= end; value++) pages.add(value)

  const sorted = [...pages].sort((a, b) => a - b)
  const items: PaginationItem[] = []
  let previous = 0
  for (const value of sorted) {
    if (value - previous === 2) items.push({ kind: 'page', page: value - 1 })
    else if (value - previous > 2) items.push({ kind: 'gap', key: `gap-${String(value)}` })
    items.push({ kind: 'page', page: value })
    previous = value
  }
  return items
}
