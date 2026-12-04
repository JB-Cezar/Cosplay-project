import { describe, it, expect } from 'vitest'
import { mapLink } from '@/lib/maps'

describe('mapLink', () => {
  it('uses map_url when present', () => {
    expect(mapLink({ map_url: 'https://maps.app.goo.gl/x', venue_name: 'A', address: 'B' })).toBe('https://maps.app.goo.gl/x')
  })
  it('falls back to search', () => {
    expect(mapLink({ map_url: null, venue_name: 'Praça Popular', address: 'Cuiabá - MT' }))
      .toBe('https://www.google.com/maps/search/?api=1&query=Pra%C3%A7a%20Popular%2C%20Cuiab%C3%A1%20-%20MT')
  })
})
