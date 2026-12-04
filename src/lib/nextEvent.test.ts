import { describe, expect, it } from 'vitest'
import { nextUpcomingEvent } from './nextEvent'
import type { EventRow } from './types'

const ev = (id: string, d: string) => ({ id, starts_at: d }) as EventRow

describe('nextUpcomingEvent', () => {
  it('picks the first event on or after today', () => {
    expect(nextUpcomingEvent([ev('a', '2026-12-01'), ev('b', '2026-12-05'), ev('c', '2026-12-09')], '2026-12-04')?.id).toBe('b')
  })
  it('works when the list is out of order', () => {
    expect(nextUpcomingEvent([ev('c', '2026-12-09'), ev('b', '2026-12-05')], '2026-12-04')?.id).toBe('b')
  })
  it('counts an event happening today as upcoming', () => {
    expect(nextUpcomingEvent([ev('a', '2026-12-04')], '2026-12-04')?.id).toBe('a')
  })
  it('returns null when every event is in the past', () => {
    expect(nextUpcomingEvent([ev('a', '2026-12-01')], '2026-12-04')).toBeNull()
  })
  it('returns null for no events', () => {
    expect(nextUpcomingEvent([], '2026-12-04')).toBeNull()
  })
})
