import Link from 'next/link'
import { Suspense } from 'react'
import { connection } from 'next/server'
import { notFound } from 'next/navigation'
import { BadgeImage } from '@/components/BadgeImage'
import { PhotoGallery } from '@/components/PhotoGallery'
import {
  getAllEventPhotosCached,
  getAllParticipationsCached,
  getAllPeopleCached,
  getEventBySlugCached,
} from '@/lib/data/cached'
import { formatEventDate, isUpcoming, todayInCuiaba } from '@/lib/dates'
import { mapLink } from '@/lib/maps'
import { effectiveCover, photosByEvent, photoUrl } from '@/lib/photos'

async function Attendees({ eventId, startsAt }: { eventId: string; startsAt: string }) {
  await connection()
  if (isUpcoming({ starts_at: startsAt }, todayInCuiaba())) return null
  const [people, participations] = await Promise.all([
    getAllPeopleCached(),
    getAllParticipationsCached(),
  ])
  const ids = new Set(participations.filter(p => p.event_id === eventId).map(p => p.person_id))
  const attendees = people.filter(p => ids.has(p.id)) // já ordenadas por nome
  return (
    <section className="mt-8">
      <h2 className="mb-3 text-2xl font-bold text-foreground">Quem participou</h2>
      {attendees.length === 0 ? (
        <p className="text-muted">Ninguém registrado neste desfile.</p>
      ) : (
        <ul className="flex flex-col">
          {attendees.map(p => (
            <li key={p.id}>
              <Link href={`/pessoas/${p.slug}`} className="inline-flex min-h-11 items-center font-semibold text-detail underline-offset-4 hover:underline">
                {p.display_name}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

// Rota bloqueante de propósito: assim um slug inexistente responde 404 de verdade (não 200 em streaming).
export const instant = false

export default async function EventPage({ params }: PageProps<'/eventos/[slug]'>) {
  const { slug } = await params
  const event = await getEventBySlugCached(slug)
  if (!event) notFound()

  const byEvent = photosByEvent(await getAllEventPhotosCached())
  const photos = byEvent.get(event.id) ?? []
  const cover = effectiveCover(event, byEvent)

  return (
    <article className="mx-auto max-w-2xl">
      {cover && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={photoUrl(cover.path)}
          alt={`Foto do desfile ${event.name}`}
          width={cover.width}
          height={cover.height}
          fetchPriority="high"
          decoding="async"
          className="mb-6 aspect-[4/3] w-full rounded-2xl border border-line bg-surface object-cover"
        />
      )}
      <div className="mb-6 flex items-center gap-4 rounded-2xl border border-line bg-surface p-4 shadow-sm">
        <BadgeImage path={event.badge_image} alt={event.name} size={96} />
        <h1 className="min-w-0 text-2xl font-bold text-foreground break-words sm:text-3xl">{event.name}</h1>
      </div>
      <dl className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-4">
        <div>
          <dt className="text-sm font-semibold uppercase tracking-wide text-muted">Data</dt>
          <dd>
            {formatEventDate(event.starts_at)}
            {event.start_time ? ` às ${event.start_time.slice(0, 5)}` : ''}
          </dd>
        </div>
        <div>
          <dt className="text-sm font-semibold uppercase tracking-wide text-muted">Local</dt>
          <dd>{event.venue_name}</dd>
          <dd className="text-muted">{event.address}</dd>
        </div>
        {event.description && (
          <div>
            <dt className="text-sm font-semibold uppercase tracking-wide text-muted">Sobre</dt>
            <dd className="whitespace-pre-line">{event.description}</dd>
          </div>
        )}
      </dl>
      <a
        href={mapLink(event)}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-accent px-5 font-semibold text-white shadow-sm hover:bg-accent-hover"
      >
        <span aria-hidden="true">📍</span> Abrir no Google Maps
      </a>
      {photos.length > 0 && (
        <section id="fotos" className="mt-8 scroll-mt-20">
          <h2 className="mb-3 text-2xl font-bold text-foreground">Fotos ({photos.length})</h2>
          <PhotoGallery photos={photos} eventName={event.name} />
          <p className="mt-4 text-muted">Quer tirar uma foto sua do site? Fale com as organizadoras.</p>
        </section>
      )}
      <Suspense fallback={null}>
        <Attendees eventId={event.id} startsAt={event.starts_at} />
      </Suspense>
    </article>
  )
}
