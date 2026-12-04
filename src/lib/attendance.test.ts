import { describe, it, expect } from 'vitest'
import { diffAttendance } from './attendance'

describe('diffAttendance', () => {
  it('no-op', () => {
    expect(diffAttendance(['a', 'b'], ['b', 'a'])).toEqual({ toAdd: [], toRemove: [] })
  })
  it('dedupes', () => {
    expect(diffAttendance(['a'], ['a', 'a', 'b', 'b'])).toEqual({ toAdd: ['b'], toRemove: [] })
  })
  it('add only', () => {
    expect(diffAttendance([], ['a', 'b'])).toEqual({ toAdd: ['a', 'b'], toRemove: [] })
  })
  it('remove only', () => {
    expect(diffAttendance(['a', 'b'], ['a'])).toEqual({ toAdd: [], toRemove: ['b'] })
  })
  it('mixed', () => {
    expect(diffAttendance(['a', 'b'], ['b', 'c'])).toEqual({ toAdd: ['c'], toRemove: ['a'] })
  })
})
