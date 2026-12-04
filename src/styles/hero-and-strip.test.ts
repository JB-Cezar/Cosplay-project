import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const read = (rel: string) => readFileSync(path.resolve(__dirname, '..', rel), 'utf8')

/** Bloco de regras de um seletor de primeiro nível (até a chave que fecha). */
function block(src: string, selector: string): string {
  const start = src.indexOf(`${selector} {`)
  if (start === -1) return ''
  let depth = 0
  for (let i = src.indexOf('{', start); i < src.length; i++) {
    if (src[i] === '{') depth++
    else if (src[i] === '}' && --depth === 0) return src.slice(start, i + 1)
  }
  return ''
}

describe('static hero banner', () => {
  it('gradient only uses colors that keep light text at 4.5:1 (no bright cyan)', () => {
    const estatico = block(read('components/home/HeroCarousel.module.scss'), '.estatico')
    expect(estatico).toContain('$cor-hero-fim')
    expect(estatico).not.toContain('$cor-ciano')
  })
})

describe('top strip', () => {
  it('link is inline so long event names are cut with an ellipsis instead of disappearing', () => {
    const link = block(read('components/site/TopStrip.module.scss'), '.link')
    expect(link).not.toMatch(/display:\s*inline-(flex|block)/)
  })
})
