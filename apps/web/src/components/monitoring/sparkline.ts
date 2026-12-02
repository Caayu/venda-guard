// Geometria da minissérie temporal das métricas. Função pura: recebe valores e devolve os
// caminhos SVG da linha e da área, numa caixa `width` × `height`, com respiro vertical para
// que a espessura da linha não seja cortada nas bordas.

export interface SparklineGeometry {
  line: string
  area: string
  /** Último ponto: recebe um marcador. */
  last: { x: number; y: number }
}

const round = (value: number) => Math.round(value * 100) / 100

export function sparklineGeometry(
  values: readonly number[],
  width: number,
  height: number,
  padding = 2,
): SparklineGeometry | null {
  if (values.length < 2 || values.some((value) => !Number.isFinite(value))) return null
  const min = Math.min(...values)
  const max = Math.max(...values)
  // Série constante: linha no meio da caixa, em vez de dividir por zero.
  const span = max - min
  const usable = height - padding * 2
  const points = values.map((value, index) => ({
    x: round((index / (values.length - 1)) * width),
    y: round(span === 0 ? height / 2 : padding + (1 - (value - min) / span) * usable),
  }))
  const line = points
    .map((point, index) => `${index === 0 ? 'M' : 'L'}${String(point.x)} ${String(point.y)}`)
    .join(' ')
  const area = `${line} L${String(width)} ${String(height)} L0 ${String(height)} Z`
  const last = points.at(-1) ?? { x: 0, y: 0 }
  return { line, area, last }
}
