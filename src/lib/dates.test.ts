import { describe, it, expect } from 'vitest'
import { todayInCuiaba, isUpcoming, canRecordAttendance, yearOf, formatEventDate } from '@/lib/dates'

describe('dates', () => {
  it('todayInCuiaba uses Cuiabá timezone', () => {
    expect(todayInCuiaba(new Date('2026-12-15T02:00:00Z'))).toBe('2026-12-14')
  })
  it('isUpcoming', () => {
    expect(isUpcoming({ starts_at: '2026-12-14' }, '2026-12-14')).toBe(true)
    expect(isUpcoming({ starts_at: '2026-12-13' }, '2026-12-14')).toBe(false)
  })
  it('canRecordAttendance allows today and past, refuses future', () => {
    expect(canRecordAttendance({ starts_at: '2026-12-14' }, '2026-12-14')).toBe(true)
    expect(canRecordAttendance({ starts_at: '2025-01-01' }, '2026-12-14')).toBe(true)
    expect(canRecordAttendance({ starts_at: '2026-12-15' }, '2026-12-14')).toBe(false)
  })
  it('yearOf', () => {
    expect(yearOf('2026-12-31')).toBe(2026)
  })
  it('formatEventDate formats a plain date without timezone shift', () => {
    const out = formatEventDate('2026-12-14')
    expect(out).toContain('14')
    expect(out).toContain('2026')
    expect(out.toLowerCase()).toContain('dez')
    expect(formatEventDate('2026-01-01')).toContain('1')
    expect(formatEventDate('2026-01-01').toLowerCase()).toContain('jan')
  })
})
