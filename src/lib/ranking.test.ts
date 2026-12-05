import { describe, expect, it } from 'vitest'
import { podiumSteps, rank, rankingYears } from './ranking'
import type { Participation, Person } from './types'

const mk = (id: string, display_name: string): Person => ({ id, slug: id, display_name })
const people = [mk('bia', 'Bia'), mk('ana', 'Ana'), mk('caio', 'Caio'), mk('duda', 'Duda')]
const events = [
  { id: 'e1', starts_at: '2025-12-31' },
  { id: 'e2', starts_at: '2026-01-01' },
  { id: 'e3', starts_at: '2026-06-10' },
]
const parts: Participation[] = [
  { event_id: 'e2', person_id: 'ana' },
  { event_id: 'e3', person_id: 'ana' },
  { event_id: 'e2', person_id: 'bia' },
  { event_id: 'e3', person_id: 'bia' },
  { event_id: 'e1', person_id: 'caio' },
  { event_id: 'e2', person_id: 'caio' },
]
const flat = (r: ReturnType<typeof rank>) => r.map(x => [x.position, x.person.display_name, x.count])

describe('rank', () => {
  it('shares positions on ties without skipping the next number, sorts alphabetically, drops zero', () => {
    expect(flat(rank(people, events, parts, 2026))).toEqual([[1, 'Ana', 2], [1, 'Bia', 2], [2, 'Caio', 1]])
  })
  it('after a tie for 2nd, the next person is 3rd (1, 2, 2, 3)', () => {
    const extra: Participation[] = [
      { event_id: 'e1', person_id: 'ana' },
      { event_id: 'e2', person_id: 'ana' },
      { event_id: 'e3', person_id: 'ana' },
      { event_id: 'e1', person_id: 'bia' },
      { event_id: 'e2', person_id: 'bia' },
      { event_id: 'e1', person_id: 'caio' },
      { event_id: 'e2', person_id: 'caio' },
      { event_id: 'e1', person_id: 'duda' },
    ]
    expect(flat(rank(people, events, extra, 'all'))).toEqual([
      [1, 'Ana', 3], [2, 'Bia', 2], [2, 'Caio', 2], [3, 'Duda', 1],
    ])
  })
  it('filters by year', () => {
    expect(rank(people, events, parts, 2025).map(r => r.person.display_name)).toEqual(['Caio'])
  })
  it('sums all years', () => {
    expect(flat(rank(people, events, parts, 'all'))).toEqual([[1, 'Ana', 2], [1, 'Bia', 2], [1, 'Caio', 2]])
  })
  it('returns empty for a year without events', () => {
    expect(rank(people, events, parts, 2030)).toEqual([])
  })
  it('ignores participations of unknown events', () => {
    expect(rank(people, events, [{ event_id: 'zz', person_id: 'ana' }], 'all')).toEqual([])
  })
})

describe('rankingYears', () => {
  it('lists event years plus current, descending', () => {
    expect(rankingYears(events, 2027)).toEqual([2027, 2026, 2025])
  })
  it('omits years after the current year', () => {
    expect(rankingYears(events, 2025)).toEqual([2025])
    expect(rankingYears([...events, { starts_at: '2028-03-01' }], 2026)).toEqual([2026, 2025])
  })
})

describe('podiumSteps', () => {
  const row = (position: number, name: string, count: number) => ({ position, person: mk(name.toLowerCase(), name), count })
  it('groups everyone in positions 1–3 by step', () => {
    const steps = podiumSteps([row(1, 'Ana', 3), row(2, 'Bia', 2), row(2, 'Caio', 2), row(3, 'Duda', 1), row(4, 'Edu', 0)])
    expect(steps.map(s => [s.position, s.rows.map(r => r.person.display_name)])).toEqual([
      [1, ['Ana']], [2, ['Bia', 'Caio']], [3, ['Duda']],
    ])
  })
  it('only returns steps that have someone', () => {
    expect(podiumSteps([row(1, 'Ana', 1)]).map(s => s.position)).toEqual([1])
    expect(podiumSteps([])).toEqual([])
  })
})
