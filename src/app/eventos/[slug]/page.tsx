import Link from 'next/link'
import { Suspense } from 'react'
import { connection } from 'next/server'
import { notFound } from 'next/navigation'
import { BadgeImage } from '@/components/BadgeImage'
import { EventInfoTriple } from '@/components/event/EventInfoTriple'
import { PhotoGallery } from '@/components/PhotoGallery'
import { SectionTitle } from '@/components/ui/SectionTitle'
import {
  getAllEventPhotosCached,
  getAllParticipationsCached,
  getAllPeopleCached,
  getEventBySlugCached,
} from '@/lib/data/cached'
import { isUpcoming, todayInCuiaba } from '@/lib/dates'
import { eventCover, photosByEvent, photoUrl } from '@/lib/photos'
import { badgeUrl } from '@/lib/data/queries'
import s from './page.module.scss'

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
    <section className={s.secao} aria-labelledby="participantes">
      <SectionTitle id="participantes">Quem participou</SectionTitle>
      {attendees.length === 0 ? (
        <p className={s.suave}>Ninguém registrado neste desfile.</p>
      ) : (
        <ul className={s.participantes}>
          {attendees.map(p => (
            <li key={p.id}>
              <Link href={`/pessoas/${p.slug}`} className={s.pessoa}>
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
  const cover = eventCover(event, byEvent)

  return (
    <article className={s.pagina}>
      {cover?.kind === 'foto' && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={photoUrl(cover.photo.path)}
          alt={`Foto do desfile ${event.name}`}
          width={cover.photo.width}
          height={cover.photo.height}
          fetchPriority="high"
          decoding="async"
          className={s.capa}
        />
      )}
      {cover?.kind === 'imagem' && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={badgeUrl(cover.path) ?? ''}
          alt={`Capa do evento ${event.name}`}
          fetchPriority="high"
          decoding="async"
          className={`${s.capa} ${s.cartaz}`}
        />
      )}
      <header className={s.cabecalho}>
        <BadgeImage path={event.badge_image} alt={event.name} size={96} />
        <h1 className={s.titulo}>{event.name}</h1>
      </header>
      <EventInfoTriple event={event} headingLevel="h2" />
      {photos.length > 0 && (
        <section id="fotos" className={`${s.secao} ${s.ancora}`} aria-labelledby="fotos-titulo">
          <SectionTitle id="fotos-titulo">Fotos ({photos.length})</SectionTitle>
          <PhotoGallery photos={photos} eventName={event.name} />
          <p className={s.nota}>Quer tirar uma foto sua do site? Fale com as organizadoras.</p>
        </section>
      )}
      <Suspense fallback={null}>
        <Attendees eventId={event.id} startsAt={event.starts_at} />
      </Suspense>
    </article>
  )
}
