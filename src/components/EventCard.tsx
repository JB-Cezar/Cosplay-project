import Link from 'next/link'
import { formatEventDate } from '@/lib/dates'
import { mapLink } from '@/lib/maps'
import type { EventRow } from '@/lib/types'
import { BadgeImage } from './BadgeImage'

export function EventCard({
  event,
  showBadge = false,
  showMapLink = false,
}: {
  event: EventRow
  showBadge?: boolean
  showMapLink?: boolean
}) {
  return (
    <li className="flex flex-col gap-2">
      <Link
        href={`/eventos/${event.slug}`}
        className="flex items-center gap-3 rounded-2xl border border-l-4 border-line border-l-accent bg-surface p-4 shadow-sm transition hover:border-accent hover:shadow-md"
      >
        {showBadge && <BadgeImage path={event.badge_image} alt={event.name} />}
        <span className="min-w-0">
          <span className="block font-bold break-words text-foreground">{event.name}</span>
          <span className="block text-sm font-semibold text-detail">
            {formatEventDate(event.starts_at)}
            {event.start_time ? ` · ${event.start_time.slice(0, 5)}` : ''}
          </span>
          <span className="block text-sm text-muted">{event.venue_name}</span>
        </span>
      </Link>
      {showMapLink && (
        <a
          href={mapLink(event)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-1 self-start rounded-full border border-line-strong bg-surface px-4 text-sm font-semibold text-foreground hover:border-botton hover:text-botton"
        >
          <span aria-hidden="true">📍</span> Ver no mapa
        </a>
      )}
    </li>
  )
}

export function EventList({
  events,
  empty,
  showBadge,
  showMapLink,
}: {
  events: EventRow[]
  empty: string
  showBadge?: boolean
  showMapLink?: boolean
}) {
  if (events.length === 0) return <p className="text-muted">{empty}</p>
  return (
    <ul className="flex flex-col gap-3">
      {events.map(e => (
        <EventCard key={e.id} event={e} showBadge={showBadge} showMapLink={showMapLink} />
      ))}
    </ul>
  )
}
