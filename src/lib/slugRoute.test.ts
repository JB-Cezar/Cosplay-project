import { describe, expect, it } from 'vitest'
import { matchSlugRoute } from './slugRoute'

describe('matchSlugRoute', () => {
  it('matches event and person detail pages', () => {
    expect(matchSlugRoute('/eventos/anime-fest-2026-12-14')).toEqual({
      table: 'events',
      slug: 'anime-fest-2026-12-14',
      valid: true,
    })
    expect(matchSlugRoute('/pessoas/bia/')).toEqual({ table: 'people', slug: 'bia', valid: true })
  })
  it('ignores list pages and deeper paths', () => {
    expect(matchSlugRoute('/eventos')).toBeNull()
    expect(matchSlugRoute('/eventos/')).toBeNull()
    expect(matchSlugRoute('/eventos/a/b')).toBeNull()
    expect(matchSlugRoute('/placar')).toBeNull()
    expect(matchSlugRoute('/admin/eventos/x')).toBeNull()
  })
  it('flags slugs that slugify can never produce', () => {
    expect(matchSlugRoute('/pessoas/Bia')?.valid).toBe(false)
    expect(matchSlugRoute('/pessoas/a%20b')?.valid).toBe(false)
    expect(matchSlugRoute('/pessoas/%E0%A4%A')?.valid).toBe(false)
    expect(matchSlugRoute('/pessoas/-bia')?.valid).toBe(false)
  })
})
