import { describe, it, expect } from 'vitest'
import { slugify, uniqueSlug, eventSlugBase } from '@/lib/slug'

describe('slug', () => {
  it('slugify', () => {
    expect(slugify('Encontro de Natal ✨ Jóoh')).toBe('encontro-de-natal-jooh')
    expect(slugify('  Ana   Clara ')).toBe('ana-clara')
  })
  it('uniqueSlug', () => {
    expect(uniqueSlug('ana', new Set(['ana', 'ana-2']))).toBe('ana-3')
    expect(uniqueSlug(slugify('Aná'), new Set(['ana']))).toBe('ana-2')
    expect(uniqueSlug('novo', new Set())).toBe('novo')
  })
  it('eventSlugBase', () => {
    expect(eventSlugBase('Desfile de Verão', '2027-01-18')).toBe('desfile-de-verao-2027-01-18')
  })
})
