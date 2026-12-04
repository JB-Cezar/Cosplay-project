import { describe, expect, it } from 'vitest'
import { contrastRatio } from './contrast'

describe('contrastRatio', () => {
  it('gives 21:1 for white on black', () => {
    expect(contrastRatio('#FFFFFF', '#000000')).toBeCloseTo(21, 0)
  })
  it('is symmetric', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 0)
  })
  it('accepts lowercase and short hex', () => {
    expect(contrastRatio('#fff', '#000')).toBeCloseTo(21, 0)
  })
  it('rates the light text on the neon background as very readable', () => {
    expect(contrastRatio('#F5F5FA', '#10101C')).toBeGreaterThan(15)
  })
  it('rates the purple as unreadable text on the neon background', () => {
    expect(contrastRatio('#7027F5', '#10101C')).toBeLessThan(4.5)
  })
})
