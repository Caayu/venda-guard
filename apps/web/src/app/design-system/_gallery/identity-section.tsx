import {
  Bell,
  ChevronDown,
  CircleAlert,
  Copy,
  EllipsisVertical,
  ExternalLink,
  Pause,
  RefreshCw,
  Search,
  Store,
} from 'lucide-react'

import { SYMBOL_DOT, SYMBOL_STROKE_PATH, SYMBOL_STROKE_WIDTH } from '@/components/brand/brand-paths'
import { BrandLogo, BrandSymbol, BrandWordmark } from '@/components/brand/logo'
import type { CheckStatus } from '@/components/ui/status'
import { statusLabel } from '@/components/ui/status'
import { StatusGlyph } from '@/components/ui/status-indicator'

import { GallerySection, Specimen, SubSection } from './primitives'

const uiIcons = [
  { Icon: Search, name: 'Search' },
  { Icon: Store, name: 'Store' },
  { Icon: Bell, name: 'Bell' },
  { Icon: Pause, name: 'Pause' },
  { Icon: RefreshCw, name: 'RefreshCw' },
  { Icon: Copy, name: 'Copy' },
  { Icon: ExternalLink, name: 'ExternalLink' },
  { Icon: ChevronDown, name: 'ChevronDown' },
  { Icon: EllipsisVertical, name: 'EllipsisVertical' },
  { Icon: CircleAlert, name: 'CircleAlert' },
]

const symbolSizes = [
  { size: 64, className: 'size-16' },
  { size: 32, className: 'size-8' },
  { size: 24, className: 'size-6' },
  { size: 16, className: 'size-4' },
]

const glyphs: { status: CheckStatus; shape: string }[] = [
  { status: 'operational', shape: 'Círculo cheio' },
  { status: 'degraded', shape: 'Triângulo' },
  { status: 'failing', shape: 'Losango' },
  { status: 'inconclusive', shape: 'Anel vazado' },
  { status: 'not-checked', shape: 'Traço' },
]

export function IdentitySection() {
  return (
    <GallerySection
      id="identidade"
      title="Identidade"
      description="O símbolo é um traço que desce, toca o fundo e se recupera até um ponto: a verificação que confirma que a loja continua vendendo. Ele lê como V, como sinal de conferido e como um percurso com estação final."
    >
      <SubSection
        title="Assinatura"
        description="Use a versão principal sobre fundos claros e a reversa sobre o verde institucional. As monocromáticas servem a impressão, marca-d'água e contextos de uma cor só."
      >
        <div className="grid gap-4 md:grid-cols-2">
          <Specimen label="Principal, sobre fundo claro">
            <div className="flex min-h-24 items-center">
              <BrandLogo className="h-8 w-auto max-w-full" />
            </div>
          </Specimen>
          <Specimen label="Reversa, sobre superfície inverse" frame="inverse">
            <div className="flex min-h-24 items-center">
              <BrandLogo tone="reverse" className="h-8 w-auto max-w-full" />
            </div>
          </Specimen>
          <Specimen label="Monocromática (currentColor)">
            <div className="flex min-h-24 items-center text-ink">
              <BrandLogo tone="mono" className="h-8 w-auto max-w-full" />
            </div>
          </Specimen>
          <Specimen label="Monocromática reversa" frame="inverse">
            <div className="flex min-h-24 items-center text-ink-inverse">
              <BrandLogo tone="mono" className="h-8 w-auto max-w-full" />
            </div>
          </Specimen>
        </div>
      </SubSection>

      <SubSection
        title="Símbolo, wordmark e favicon"
        description="O símbolo funciona sozinho a partir de 16 px. O wordmark é Funnel Display 600 convertido em contornos, com espaçamento de -0,02 em; não depende de fonte instalada."
      >
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <Specimen label="Símbolo em 64, 32, 24 e 16 px">
            <div className="flex flex-wrap items-end gap-6">
              {symbolSizes.map(({ size, className }) => (
                <div key={size} className="flex flex-col items-center gap-2">
                  <BrandSymbol label={`Símbolo em ${String(size)} px`} className={className} />
                  <span className="text-xs text-ink-muted tabular-nums">{size} px</span>
                </div>
              ))}
            </div>
          </Specimen>
          <Specimen label="Favicon (fundo institucional, cantos de 7/32)">
            <div className="flex items-end gap-5">
              {[48, 32, 16].map((size) => (
                <svg
                  key={size}
                  viewBox="0 0 32 32"
                  width={size}
                  height={size}
                  role="img"
                  aria-label={`Favicon em ${String(size)} px`}
                >
                  <rect width="32" height="32" rx="7" className="fill-inverse" />
                  <BrandSymbolShapesReverse />
                </svg>
              ))}
            </div>
          </Specimen>
          <Specimen label="Wordmark isolado" className="lg:col-span-2">
            <BrandWordmark className="h-7 w-auto max-w-full" />
          </Specimen>
        </div>
        <ul className="mt-5 grid gap-x-8 gap-y-2 text-sm text-ink-muted md:grid-cols-3">
          <li>
            <span className="font-medium text-ink">Área de proteção:</span> a altura do ponto em
            todos os lados.
          </li>
          <li>
            <span className="font-medium text-ink">Tamanho mínimo:</span> assinatura com 16 px de
            altura; símbolo com 16 px.
          </li>
          <li>
            <span className="font-medium text-ink">Arquivos:</span> SVG em{' '}
            <code className="font-mono text-ink">docs/brand/</code>.
          </li>
        </ul>
      </SubSection>

      <SubSection
        title="Linguagem de estados"
        description="Cada estado tem uma forma própria, além da cor e do texto. Uma pessoa que não distingue verde de vermelho ainda separa um círculo de um losango."
      >
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {glyphs.map((glyph) => (
            <li
              key={glyph.status}
              className="flex items-center gap-3 rounded-md border border-line bg-surface px-4 py-3"
            >
              <StatusGlyph status={glyph.status} className="size-4" />
              <span className="flex flex-col">
                <span className="font-medium text-ink">{statusLabel[glyph.status]}</span>
                <span className="text-sm text-ink-muted">{glyph.shape}</span>
              </span>
            </li>
          ))}
        </ul>
      </SubSection>

      <SubSection
        title="Iconografia"
        description="Ícones de interface vêm do Lucide, com traço de 1,75 px, em 16 ou 20 px e na cor do texto ao lado. Nunca dentro de quadrados coloridos. Estados usam as formas acima, desenhadas para o produto."
      >
        <Specimen>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-5">
            {uiIcons.map(({ Icon, name }) => (
              <li key={name} className="flex items-center gap-2.5 text-sm text-ink-muted">
                <Icon aria-hidden="true" className="size-5 text-ink" strokeWidth={1.75} />
                <code className="truncate font-mono text-xs">{name}</code>
              </li>
            ))}
          </ul>
        </Specimen>
      </SubSection>
    </GallerySection>
  )
}

/** Formas do símbolo na versão reversa, para compor o favicon dentro de outro SVG. */
function BrandSymbolShapesReverse() {
  return (
    <>
      <path
        d={SYMBOL_STROKE_PATH}
        fill="none"
        className="stroke-ink-inverse"
        strokeWidth={SYMBOL_STROKE_WIDTH}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={SYMBOL_DOT.cx} cy={SYMBOL_DOT.cy} r={SYMBOL_DOT.r} className="fill-accent" />
    </>
  )
}
