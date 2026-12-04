import { describe, expect, it } from 'vitest'
import { fitWithin } from './image'

describe('fitWithin', () => {
  it('shrinks landscape images by the longest side', () => {
    expect(fitWithin(4032, 3024, 1024)).toEqual({ width: 1024, height: 768 })
  })
  it('shrinks portrait images by the longest side', () => {
    expect(fitWithin(3024, 4032, 1024)).toEqual({ width: 768, height: 1024 })
  })
  it('shrinks squares', () => {
    expect(fitWithin(2000, 2000, 1024)).toEqual({ width: 1024, height: 1024 })
  })
  it('never upscales', () => {
    expect(fitWithin(500, 300, 1024)).toEqual({ width: 500, height: 300 })
    expect(fitWithin(1024, 10, 1024)).toEqual({ width: 1024, height: 10 })
  })
  it('keeps at least 1px on extreme ratios', () => {
    expect(fitWithin(10000, 2, 1024)).toEqual({ width: 1024, height: 1 })
  })
  it('returns zero size for invalid input', () => {
    expect(fitWithin(0, 100, 1024)).toEqual({ width: 0, height: 0 })
    expect(fitWithin(NaN, 100, 1024)).toEqual({ width: 0, height: 0 })
  })
})
