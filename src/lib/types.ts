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
  cover_photo_id: string | null
  cover_image: string | null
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

export interface EventPhoto {
  id: string
  event_id: string
  path: string
  thumb_path: string
  width: number
  height: number
  created_at: string
}
