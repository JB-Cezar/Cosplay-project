import Link from 'next/link'
import { formatEventDate } from '@/lib/dates'
import { mapLink } from '@/lib/maps'
import { effectiveCover, photoUrl } from '@/lib/photos'
import type { EventPhoto, EventRow } from '@/lib/types'
import { BadgeImage } from './BadgeImage'

export function EventCard({
  event,
  cover = null,
  showBadge = false,
  showMapLink = false,
}: {
  event: EventRow
  cover?: EventPhoto | null
  showBadge?: boolean
  showMapLink?: boolean
}) {
  return (
    <li className="flex flex-col gap-2">
      <div className="rounded-2xl border border-line bg-surface shadow-sm transition hover:border-accent hover:shadow-md">
        <Link href={`/eventos/${event.slug}`} className="block rounded-2xl">
          <span className="relative block aspect-[4/3] w-full overflow-hidden rounded-t-2xl">
            {cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={photoUrl(cover.thumb_path)}
                alt={`Foto do desfile ${event.name}`}
                width={cover.width}
                height={cover.height}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
            ) : (
              <span
                aria-hidden="true"
                className="flex h-full w-full items-center justify-center bg-gradient-to-br from-accent to-detail-deep text-5xl"
              >
                🌸
              </span>
            )}
            {showBadge && event.badge_image && (
              <span className="absolute right-3 bottom-3 rounded-full shadow-lg">
                <BadgeImage path={event.badge_image} alt={`Botton ${event.name}`} size={44} />
              </span>
            )}
          </span>
          <span className="block p-4">
            <span className="block font-bold break-words text-foreground">{event.name}</span>
            <span className="block text-sm font-semibold text-detail">
              {formatEventDate(event.starts_at)}
              {event.start_time ? ` · ${event.start_time.slice(0, 5)}` : ''}
            </span>
            <span className="block text-sm break-words text-muted">{event.venue_name}</span>
          </span>
        </Link>
      </div>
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
  photos,
}: {
  events: EventRow[]
  empty: string
  showBadge?: boolean
  showMapLink?: boolean
  /** Fotos agrupadas por evento (photosByEvent); a capa de cada card vem daqui. */
  photos?: Map<string, EventPhoto[]>
}) {
  if (events.length === 0) return <p className="text-muted">{empty}</p>
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {events.map(e => (
        <EventCard
          key={e.id}
          event={e}
          cover={photos ? effectiveCover(e, photos) : null}
          showBadge={showBadge}
          showMapLink={showMapLink}
        />
      ))}
    </ul>
  )
}
