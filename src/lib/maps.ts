import type { EventRow } from './types'

export function mapLink(e: Pick<EventRow, 'map_url' | 'venue_name' | 'address'>): string {
  if (e.map_url) return e.map_url
  const query = encodeURIComponent(`${e.venue_name}, ${e.address}`)
  return `https://www.google.com/maps/search/?api=1&query=${query}`
}
