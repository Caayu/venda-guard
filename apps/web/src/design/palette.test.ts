import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

import {
  contrastPairs,
  contrastRatio,
  primitives,
  resolveSemantic,
  semanticColors,
  type SemanticColor,
} from './palette'

const css = readFileSync(path.join(import.meta.dirname, '../app/globals.css'), 'utf8')

function declarations(pattern: RegExp): Map<string, string> {
  return new Map([...css.matchAll(pattern)].map((match) => [match[1] ?? '', match[2] ?? '']))
}

describe('funções de contraste', () => {
  it('reproduz os valores de referência da especificação', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5)
    expect(contrastRatio('#ffffff', '#ffffff')).toBe(1)
    // #767676 sobre branco é o cinza mais claro que atinge 4,5:1.
    expect(contrastRatio('#767676', '#ffffff')).toBeCloseTo(4.54, 2)
  })

  it('rejeita cores fora do formato #rrggbb', () => {
    expect(() => contrastRatio('red', '#ffffff')).toThrow(/cor inválida/)
  })
})

describe('tokens de cor', () => {
  it('as primitivas do CSS e de palette.ts são idênticas', () => {
    const fromCss = declarations(/--(vg-[a-z0-9-]+):\s*(#[0-9a-f]{6});/gi)

    expect(Object.fromEntries(fromCss)).toEqual(primitives)
  })

  it('cada token semântico do CSS aponta para a primitiva declarada em palette.ts', () => {
    const fromCss = declarations(/--color-([a-z0-9-]+):\s*var\(--(vg-[a-z0-9-]+)\);/g)

    expect(Object.fromEntries(fromCss)).toEqual(semanticColors)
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
