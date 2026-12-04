import { describe, it, expect } from 'vitest'
import { normalizeName, cleanDisplayName, findSimilar } from './names'

const ppl = [
  { id: '1', slug: 'jooh-cosplay', display_name: 'Jooh Cosplay' },
  { id: '2', slug: 'victoria-bettiol', display_name: 'Victória Bettiol' },
]

describe('names', () => {
  it('normalizeName', () => {
    expect(normalizeName('  Jóoh   Cosplay ')).toBe('jooh cosplay')
  })
  it('cleanDisplayName', () => {
    expect(cleanDisplayName('  Jooh   Cosplay ')).toBe('Jooh Cosplay')
  })
  it('findSimilar matches equal, typo and contained names', () => {
    expect(findSimilar('jooh cosplay', ppl).map(p => p.id)).toEqual(['1'])
    expect(findSimilar('Victoria Betiol', ppl).map(p => p.id)).toEqual(['2'])
    expect(findSimilar('Jooh', ppl).map(p => p.id)).toEqual(['1'])
  })
  it('findSimilar returns nothing for unrelated names', () => {
    expect(findSimilar('Caio', ppl)).toEqual([])
  })
  it('short names get no fuzzy matching', () => {
    expect(findSimilar('Ana', [{ id: '3', slug: 'ama', display_name: 'Ama' }])).toEqual([])
  })
  it('empty or whitespace name returns []', () => {
    expect(findSimilar('', ppl)).toEqual([])
    expect(findSimilar('   ', ppl)).toEqual([])
  })
  it('keeps input order', () => {
    const list = [
      { id: 'b', slug: 'b', display_name: 'Maria Silva' },
      { id: 'a', slug: 'a', display_name: 'Maria' },
    ]
    expect(findSimilar('Maria', list).map(p => p.id)).toEqual(['b', 'a'])
  })
})

import { validateDisplayName } from './names'

describe('validateDisplayName', () => {
  it('rejects empty/whitespace', () => {
    expect(validateDisplayName('   ')).toEqual({ error: 'Digite um nome.' })
  })
  it('rejects too long', () => {
    expect(validateDisplayName('a'.repeat(61))).toEqual({
      error: 'Nome muito longo (máx. 60 caracteres).',
    })
  })
  it('accepts exactly 60 and cleans', () => {
    expect(validateDisplayName('a'.repeat(60))).toEqual({ name: 'a'.repeat(60) })
    expect(validateDisplayName('  Jooh   Cosplay ')).toEqual({ name: 'Jooh Cosplay' })
  })
})
