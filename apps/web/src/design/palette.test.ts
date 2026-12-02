import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

import {
  auroraStops,
  contrastPairs,
  contrastRatio,
  inverseContrastPairs,
  inverseSemanticColors,
  primitives,
  relativeLuminance,
  resolveSemantic,
  semanticColors,
  type SemanticColor,
} from './palette'

const css = readFileSync(path.join(import.meta.dirname, '../app/globals.css'), 'utf8')

function declarations(pattern: RegExp, source = css): Map<string, string> {
  return new Map([...source.matchAll(pattern)].map((match) => [match[1] ?? '', match[2] ?? '']))
}

/** Conteúdo do primeiro bloco `{ … }` aberto logo após `opener` (chaves balanceadas). */
function block(opener: string): string {
  const start = css.indexOf(opener)
  if (start === -1) throw new Error(`bloco não encontrado: ${opener}`)
  const open = css.indexOf('{', start)
  let depth = 0
  for (let index = open; index < css.length; index += 1) {
    if (css[index] === '{') depth += 1
    if (css[index] === '}') depth -= 1
    if (depth === 0) return css.slice(open + 1, index)
  }
  throw new Error(`bloco sem fechamento: ${opener}`)
}

const semanticDeclaration = /--color-([a-z0-9-]+):\s*var\(--(vg-[a-z0-9-]+)\);/g

describe('funções de contraste', () => {
  it('reproduz os valores de referência da especificação', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5)
    expect(contrastRatio('#ffffff', '#ffffff')).toBe(1)
    // #767676 sobre branco é o cinza mais claro que atinge 4,5:1.
    expect(contrastRatio('#767676', '#ffffff')).toBeCloseTo(4.54, 2)
  })

  it('rejeita cores fora do formato #rrggbb', () => {
    expect(() => contrastRatio('red', '#ffffff')).toThrow(/cor inválida/)
    expect(() => relativeLuminance('#12345')).toThrow(/cor inválida/)
    expect(() => relativeLuminance('#gg0000')).toThrow(/cor inválida/)
  })
})

describe('tokens de cor', () => {
  it('as primitivas do CSS e de palette.ts são idênticas', () => {
    const fromCss = declarations(/--(vg-[a-z0-9-]+):\s*(#[0-9a-f]{6});/gi)

    expect(Object.fromEntries(fromCss)).toEqual(primitives)
  })

  it('cada token semântico do CSS aponta para a primitiva declarada em palette.ts', () => {
    const fromCss = declarations(semanticDeclaration, block('@theme static'))

    expect(Object.fromEntries(fromCss)).toEqual(semanticColors)
  })

  it('o contexto inverso do CSS redefine exatamente os tokens de palette.ts', () => {
    const fromCss = declarations(semanticDeclaration, block("[data-surface='inverse'] {"))

    expect(Object.fromEntries(fromCss)).toEqual(inverseSemanticColors)
  })

  it('o gradiente de marca nunca usa uma cor de estado', () => {
    const stateTokens = Object.entries(semanticColors)
      .filter(([token]) => /^(success|warning|danger|inconclusive)-/.test(token))
      .map(([, primitive]) => primitive)
    const inverseStates = Object.entries(inverseSemanticColors)
      .filter(([token]) => /^(success|warning|danger|inconclusive)-/.test(token))
      .map(([, primitive]) => primitive)
    const gradient = block(':root {\n  color-scheme')

    for (const stop of auroraStops) {
      expect(stateTokens).not.toContain(stop)
      expect(inverseStates).not.toContain(stop)
      expect(gradient).toContain(`var(--${stop})`)
    }
  })

  it('o contexto inverso só redefine tokens que existem no tema padrão', () => {
    const unknown = Object.keys(inverseSemanticColors).filter((token) => !(token in semanticColors))

    expect(unknown).toEqual([])
  })

  it('não há valores hexadecimais fora das primitivas nos componentes', () => {
    const componentsDir = path.join(import.meta.dirname, '../components')
    const files = readdirRecursive(componentsDir).filter((file) => file.endsWith('.tsx'))
    const offenders = files.filter((file) => /#[0-9a-f]{3,8}\b/i.test(readFileSync(file, 'utf8')))

    expect(offenders).toEqual([])
  })
})

describe('contraste dos pares semânticos (WCAG 2.2 AA)', () => {
  it.each(contrastPairs)(
    '$foreground sobre $background ($usage) atinge $minimum:1',
    ({ foreground, background, minimum }) => {
      const ratio = contrastRatio(resolveSemantic(foreground), resolveSemantic(background))

      expect(ratio).toBeGreaterThanOrEqual(minimum)
    },
  )

  it.each(inverseContrastPairs)(
    'no contexto inverso, $foreground sobre $background ($usage) atinge $minimum:1',
    ({ foreground, background, minimum }) => {
      const ratio = contrastRatio(
        resolveSemantic(foreground, 'inverse'),
        resolveSemantic(background, 'inverse'),
      )

      expect(ratio).toBeGreaterThanOrEqual(minimum)
    },
  )

  it('no contexto inverso, todo token de texto ou indicador redefinido é verificado', () => {
    const checked = new Set<string>(inverseContrastPairs.map((pair) => pair.foreground))
    const mustBeChecked = Object.keys(inverseSemanticColors).filter((token) =>
      /^(ink|on-|.*-ink$|.*-mark$|line-strong$|focus$|action$)/.test(token),
    )

    expect(mustBeChecked.filter((token) => !checked.has(token))).toEqual([])
  })

  it('tokens não redefinidos mantêm o valor padrão no contexto inverso', () => {
    expect(resolveSemantic('chart-2', 'inverse')).toBe(resolveSemantic('chart-2'))
    expect(resolveSemantic('ink', 'inverse')).not.toBe(resolveSemantic('ink'))
  })

  it('todo token de texto ou indicador participa de ao menos um par verificado', () => {
    const checked = new Set<SemanticColor>(contrastPairs.map((pair) => pair.foreground))
    const mustBeChecked = (Object.keys(semanticColors) as SemanticColor[]).filter((token) =>
      /^(ink|on-|.*-ink$|.*-mark$|line-strong$|focus(-inverse)?$|chart-\d$)/.test(token),
    )

    expect(mustBeChecked.filter((token) => !checked.has(token))).toEqual([])
  })
})

function readdirRecursive(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name)
    return entry.isDirectory() ? readdirRecursive(full) : [full]
  })
}
