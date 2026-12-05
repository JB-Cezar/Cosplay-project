import Link from 'next/link'
import { formatEventDate } from '@/lib/dates'
import { mapLink } from '@/lib/maps'
import { badgeUrl } from '@/lib/data/queries'
import { eventCover, photoUrl, type Cover } from '@/lib/photos'
import type { EventPhoto, EventRow } from '@/lib/types'
import { BadgeImage } from './BadgeImage'
import { Button } from './ui/Button'
import s from './EventCard.module.scss'

export function EventCard({
  event,
  cover = null,
  showBadge = false,
  showMapLink = false,
}: {
  event: EventRow
  cover?: Cover | null
  showBadge?: boolean
  showMapLink?: boolean
}) {
  return (
    <li className={s.item}>
      <Link href={`/eventos/${event.slug}`} className={s.card}>
        <span className={s.capa}>
          {cover?.kind === 'foto' ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={photoUrl(cover.photo.thumb_path)}
              alt=""
              width={cover.photo.width}
              height={cover.photo.height}
              loading="lazy"
              decoding="async"
              className={s.foto}
            />
          ) : cover?.kind === 'imagem' ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={badgeUrl(cover.path) ?? ''} alt="" loading="lazy" decoding="async" className={s.foto} />
          ) : (
            <span aria-hidden="true" className={s.semCapa}>
              🌸
            </span>
          )}
          {showBadge && event.badge_image && (
            <span className={s.broche}>
              <BadgeImage path={event.badge_image} alt={`Botton ${event.name}`} size={44} />
            </span>
          )}
        </span>
        <span className={s.info}>
          <span className={s.nome}>{event.name}</span>
          <span className={s.data}>
            {formatEventDate(event.starts_at)}
            {event.start_time ? ` · ${event.start_time.slice(0, 5)}` : ''}
          </span>
          <span className={s.local}>{event.venue_name}</span>
        </span>
      </Link>
      {showMapLink && (
        <Button variant="contorno" href={mapLink(event)} external className={s.mapa}>
          <span aria-hidden="true">📍</span> Ver no mapa
        </Button>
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
  if (events.length === 0) return <p className={s.vazio}>{empty}</p>
  return (
    <ul className={s.lista}>
      {events.map(e => (
        <EventCard
          key={e.id}
          event={e}
          cover={eventCover(e, photos ?? new Map())}
          showBadge={showBadge}
          showMapLink={showMapLink}
        />
      ))}
    </ul>
  )
}
