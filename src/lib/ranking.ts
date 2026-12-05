import { yearOf } from './dates'
import type { EventRow, Participation, Person } from './types'

export type RankRow = { position: number; person: Person; count: number }

export function rank(
  people: Person[],
  events: Pick<EventRow, 'id' | 'starts_at'>[],
  participations: Participation[],
  year: number | 'all',
): RankRow[] {
  const eventIds = new Set(
    events.filter(e => year === 'all' || yearOf(e.starts_at) === year).map(e => e.id),
  )
  const counts = new Map<string, number>()
  const seen = new Set<string>()
  for (const p of participations) {
    if (!eventIds.has(p.event_id)) continue
    const key = `${p.event_id}|${p.person_id}`
    if (seen.has(key)) continue
    seen.add(key)
    counts.set(p.person_id, (counts.get(p.person_id) ?? 0) + 1)
  }
  const rows = people
    .map(person => ({ person, count: counts.get(person.id) ?? 0 }))
    .filter(r => r.count > 0)
    .sort(
      (a, b) =>
        b.count - a.count || a.person.display_name.localeCompare(b.person.display_name, 'pt-BR'),
    )
  const out: RankRow[] = []
  rows.forEach((r, i) => {
    const tied = i > 0 && rows[i - 1].count === r.count
    // empate divide a posição; o próximo vem logo depois, sem pular número (1, 2, 2, 3)
    const position = i === 0 ? 1 : tied ? out[i - 1].position : out[i - 1].position + 1
    out.push({ ...r, position })
  })
  return out
}

export function rankingYears(events: Pick<EventRow, 'starts_at'>[], currentYear: number): number[] {
  // Anos futuros não ganham aba: presença só conta a partir do dia do evento.
  const years = new Set(events.map(e => yearOf(e.starts_at)).filter(y => y <= currentYear))
  years.add(currentYear)
  return [...years].sort((a, b) => b - a)
}

export type PodiumStep = { position: number; rows: RankRow[] }

/** Degraus do pódio (posições 1 a 3), só os que têm alguém. Empatados dividem o degrau. */
export function podiumSteps(rows: RankRow[]): PodiumStep[] {
  return [1, 2, 3]
    .map(position => ({ position, rows: rows.filter(r => r.position === position) }))
    .filter(step => step.rows.length > 0)
}
