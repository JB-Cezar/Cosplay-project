import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { contrastRatio } from '@/lib/contrast'

const tokensFile = path.resolve(__dirname, '_tokens.scss')

function readTokens() {
  const src = readFileSync(tokensFile, 'utf8')
  const colors = new Map<string, string>()
  for (const m of src.matchAll(/^\$([a-z0-9-]+):\s*(#[0-9a-fA-F]{3,8})\s*;/gm)) {
    colors.set(m[1], m[2])
  }
  const block = src.match(/\$pares-contraste:\s*\(([\s\S]*?)\);/)
  const pairs: { text: string; bg: string; min: number }[] = []
  if (block) {
    for (const m of block[1].matchAll(/\(\s*\$([a-z0-9-]+)\s*,?\s*\$([a-z0-9-]+)\s*,?\s*([0-9.]+)\s*\)/g)) {
      pairs.push({ text: m[1], bg: m[2], min: Number(m[3]) })
    }
  }
  return { colors, pairs }
}

const required: [string, string, number][] = [
  ['cor-texto', 'cor-fundo', 4.5],
  ['cor-texto', 'cor-superficie', 4.5],
  ['cor-texto-suave', 'cor-fundo', 4.5],
  ['cor-texto-suave', 'cor-superficie', 4.5],
  ['cor-ciano', 'cor-fundo', 4.5],
  ['cor-ciano', 'cor-superficie', 4.5],
  ['cor-rosa', 'cor-fundo', 4.5],
  ['cor-claro', 'cor-roxo', 4.5],
  ['cor-fundo', 'cor-rosa', 4.5],
  ['cor-fundo', 'cor-ciano', 4.5],
  ['cor-erro', 'cor-superficie', 4.5],
  ['cor-sucesso', 'cor-superficie', 4.5],
  ['cor-borda-campo', 'cor-superficie', 3],
  ['cor-claro', 'cor-hero-fim', 4.5], // fim do degradê do banner sem fotos
]

describe('_tokens.scss contrast pairs', () => {
  const { colors, pairs } = readTokens()

  it('declares the five palette colors exactly', () => {
    expect(colors.get('cor-fundo')?.toUpperCase()).toBe('#10101C')
    expect(colors.get('cor-roxo')?.toUpperCase()).toBe('#7027F5')
    expect(colors.get('cor-ciano')?.toUpperCase()).toBe('#00D9FF')
    expect(colors.get('cor-rosa')?.toUpperCase()).toBe('#FF3DAE')
    expect(colors.get('cor-claro')?.toUpperCase()).toBe('#F5F5FA')
  })

  it('lists every required pair in $pares-contraste', () => {
    for (const [text, bg, min] of required) {
      expect(pairs, `${text} on ${bg}`).toContainEqual({ text, bg, min })
    }
  })

  it('meets the minimum ratio for every declared pair', () => {
    for (const { text, bg, min } of pairs) {
      const a = colors.get(text)
      const b = colors.get(bg)
      expect(a, `token $${text}`).toBeDefined()
      expect(b, `token $${bg}`).toBeDefined()
      expect(contrastRatio(a!, b!), `${text} on ${bg}`).toBeGreaterThanOrEqual(min)
    }
  })

  it('never uses the purple as a text color', () => {
    for (const { text } of pairs) expect(text).not.toBe('cor-roxo')
  })
})
