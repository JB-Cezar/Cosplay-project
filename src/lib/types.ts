export interface EventRow {
  id: string
  slug: string
  name: string
  starts_at: string // YYYY-MM-DD
  start_time: string | null
  venue_name: string
  address: string
  map_url: string | null
  description: string | null
  badge_image: string | null
}

export interface Person {
  id: string
  slug: string
  display_name: string
}

export interface Participation {
  event_id: string
  person_id: string
}
