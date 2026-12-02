import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

import { SYMBOL_DOT, SYMBOL_STROKE_PATH, WORDMARK_PATH } from './brand-paths'

const repoRoot = path.join(import.meta.dirname, '../../../../..')
const brandDir = path.join(repoRoot, 'docs/brand')
const assets = readdirSync(brandDir)
  .filter((file) => file.endsWith('.svg'))
  .map((file) => ({ name: file, svg: readFileSync(path.join(brandDir, file), 'utf8') }))
const favicon = readFileSync(path.join(import.meta.dirname, '../../app/icon.svg'), 'utf8')

describe('assets da marca', () => {
  it('existem todas as versões previstas', () => {
    expect(assets.map((asset) => asset.name).sort()).toEqual([
      'vendaguard-logo-mono-dark.svg',
      'vendaguard-logo-mono-light.svg',
      'vendaguard-logo-reverse.svg',
      'vendaguard-logo.svg',
      'vendaguard-symbol-mono-dark.svg',
      'vendaguard-symbol-mono-light.svg',
      'vendaguard-symbol-reverse.svg',
      'vendaguard-symbol.svg',
      'vendaguard-wordmark.svg',
    ])
  })

  it.each([...assets, { name: 'app/icon.svg', svg: favicon }])(
    '$name é SVG autocontido, sem scripts nem recursos externos',
    ({ svg }) => {
      expect(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"')).toBe(true)
      expect(svg).not.toMatch(/<script|<image|<foreignObject|href=|url\(|@import|<style/i)
      expect(Buffer.byteLength(svg)).toBeLessThan(6 * 1024)
    },
  )

  it('arquivos e componentes usam a mesma geometria (sem divergência)', () => {
    for (const { name, svg } of assets) {
      if (name.includes('wordmark')) {
        expect(svg, name).toContain(WORDMARK_PATH)
        continue
      }
      expect(svg, name).toContain(`d="${SYMBOL_STROKE_PATH}"`)
      expect(svg, name).toContain(`cx="${String(SYMBOL_DOT.cx)}"`)
      if (name.includes('logo')) expect(svg, name).toContain(WORDMARK_PATH)
    }
    expect(favicon).toContain(`d="${SYMBOL_STROKE_PATH}"`)
  })

  it('versões que vão para fora do produto têm nome acessível', () => {
    for (const { name, svg } of assets) {
      expect(svg, name).toContain('<title>VendaGuard</title>')
    }
  })
})
