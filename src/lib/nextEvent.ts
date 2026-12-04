import { isUpcoming } from './dates'
import type { EventRow } from './types'

/** O próximo evento (hoje conta como próximo), ou null se não houver. */
export function nextUpcomingEvent<T extends Pick<EventRow, 'starts_at'>>(events: T[], today: string): T | null {
  let best: T | null = null
  for (const e of events) {
    if (!isUpcoming(e, today)) continue
    if (!best || e.starts_at < best.starts_at) best = e
  }
  return best
}
