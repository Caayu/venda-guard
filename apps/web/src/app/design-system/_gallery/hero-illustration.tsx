import { StatusGlyph } from '@/components/ui/status-indicator'

import { formatMetric } from '@/components/monitoring/format'
import { sparklineGeometry } from '@/components/monitoring/sparkline'

import { demoAvailabilitySeries } from './demo-data'

// Ilustração original da galeria: a jornada de compra como fragmentos de produto flutuando
// sobre a faixa aurora. Mostra o trabalho do VendaGuard em um olhar — percorrer a jornada,
// encontrar o ponto em que a venda para e avisar. Decorativa: o mesmo conteúdo aparece, com
// semântica completa, nos componentes da página.

const stations = [
  { label: 'Produto', status: 'operational' },
  { label: 'Carrinho', status: 'operational' },
  { label: 'Checkout', status: 'failing' },
  { label: 'Pagamento', status: 'not-checked' },
] as const

function MiniSparkline() {
  const geometry = sparklineGeometry(demoAvailabilitySeries, 220, 48, 4)
  if (geometry === null) return null
  return (
    <svg viewBox="0 0 220 48" preserveAspectRatio="none" className="mt-3 h-12 w-full">
      <defs>
        <linearGradient id="ilustracao-linha" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" style={{ stopColor: 'var(--vg-aurora-cyan)' }} />
          <stop offset="0.6" style={{ stopColor: 'var(--vg-aurora-azure)' }} />
          <stop offset="1" style={{ stopColor: 'var(--vg-aurora-violet)' }} />
        </linearGradient>
        <linearGradient id="ilustracao-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--vg-aurora-azure)', stopOpacity: 0.35 }} />
          <stop offset="1" style={{ stopColor: 'var(--vg-aurora-azure)', stopOpacity: 0 }} />
        </linearGradient>
      </defs>
      <path d={geometry.area} fill="url(#ilustracao-area)" />
      <path
        d={geometry.line}
        fill="none"
        stroke="url(#ilustracao-linha)"
        strokeWidth="2"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
      <circle
        cx={geometry.last.x}
        cy={geometry.last.y}
        r="3.5"
        style={{ fill: 'var(--vg-aurora-violet)' }}
      />
    </svg>
  )
}

export function HeroIllustration() {
  const availability = formatMetric(0.9786, 'percent')
  return (
    <div aria-hidden="true" className="relative h-[27.5rem] w-full max-w-xl select-none">
      {/* Cartão da jornada: o fluxo percorre as estações e para no checkout. */}
      <div className="absolute top-4 left-0 w-[86%] rounded-lg bg-surface p-5 shadow-floating ring-1 ring-line/70">
        <div className="flex items-baseline justify-between gap-4">
          <p className="text-sm font-medium text-ink">Compra com Pix</p>
          <p className="text-xs text-ink-muted tabular-nums">Verificada às 08:00</p>
        </div>
        <div className="relative mt-6 grid grid-cols-4">
          <span className="absolute top-[0.6875rem] right-[12.5%] left-[12.5%] h-0.5 rounded-full bg-[repeating-linear-gradient(90deg,var(--color-line-strong)_0_5px,transparent_5px_10px)]" />
          <span className="absolute top-[0.6875rem] left-[12.5%] h-0.5 w-[50%] rounded-full bg-flow" />
          {stations.map((station) => (
            <div key={station.label} className="relative flex flex-col items-center gap-2">
              <span
                className={
                  station.status === 'failing'
                    ? 'flex size-6 items-center justify-center rounded-full bg-surface ring-4 ring-danger-soft'
                    : 'flex size-6 items-center justify-center rounded-full bg-surface ring-1 ring-line'
                }
              >
                <StatusGlyph
                  status={station.status}
                  className={station.status === 'failing' ? 'size-3.5' : 'size-2.5'}
                />
              </span>
              <span className="text-xs font-medium text-ink">{station.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Visor: disponibilidade do mês, no azul-noite do instrumento. */}
      <div
        data-surface="inverse"
        className="absolute right-0 bottom-0 w-[64%] rounded-lg bg-observatory p-5 text-ink shadow-floating"
      >
        <p className="text-xs font-medium text-ink-muted">Disponibilidade, 30 dias</p>
        <p className="mt-1 font-display text-3xl font-medium tabular-nums">
          {availability.value}
          <span className="ml-1 font-sans text-lg font-normal text-ink-muted">
            {availability.unit}
          </span>
        </p>
        <MiniSparkline />
      </div>

      {/* Aviso: o ponto em que a venda parou, com a consequência em linguagem do lojista. */}
      <div className="absolute top-[11.5rem] left-[-1.5rem] w-[56%] rounded-md bg-surface px-4 py-3 shadow-floating ring-1 ring-line/70">
        <p className="flex items-center gap-2 text-sm font-semibold text-danger-ink">
          <StatusGlyph status="failing" />
          Checkout interrompido
        </p>
        <p className="mt-1 text-xs text-ink-muted">Erro 502 ao calcular o frete pelo CEP</p>
      </div>
    </div>
  )
}
