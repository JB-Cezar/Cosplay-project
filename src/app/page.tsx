import Link from 'next/link'
import { Suspense } from 'react'
import { connection } from 'next/server'
import { EventList } from '@/components/EventCard'
import { HomeHero } from '@/components/HomeHero'
import { RankingTable } from '@/components/RankingTable'
import {
  getAllEventPhotosCached,
  getAllEventsCached,
  getAllParticipationsCached,
  getAllPeopleCached,
} from '@/lib/data/cached'
import { isUpcoming, todayInCuiaba, yearOf } from '@/lib/dates'
import { effectiveCover, latestEventWithPhotos, photosByEvent, photoUrl, sortRecentPhotos } from '@/lib/photos'
import { rank } from '@/lib/ranking'

async function HomeContent() {
  await connection() // "hoje" depende do momento da requisição
  const today = todayInCuiaba()
  const [events, people, participations, allPhotos] = await Promise.all([
    getAllEventsCached(),
    getAllPeopleCached(),
    getAllParticipationsCached(),
    getAllEventPhotosCached(),
  ])
  const byEvent = photosByEvent(allPhotos)
  const heroEvent = latestEventWithPhotos(events, byEvent, today)
  const heroCover = heroEvent ? effectiveCover(heroEvent, byEvent) : null
  const recent = sortRecentPhotos(allPhotos, events, today, 8)
  const eventById = new Map(events.map(e => [e.id, e]))
  const upcoming = events.filter(e => isUpcoming(e, today)).slice(0, 3) // já em ordem asc
  const past = events.filter(e => !isUpcoming(e, today)).reverse().slice(0, 4)
  const year = yearOf(today)
  const top = rank(people, events, participations, year).slice(0, 10)

  return (
    <>
      <HomeHero event={heroEvent} cover={heroCover} />
      {recent.length > 0 && (
        <section className="mb-10" aria-labelledby="fotos-recentes">
          <h2 id="fotos-recentes" className="mb-3 text-2xl font-bold text-foreground">Fotos recentes</h2>
          <ul className="-mx-4 flex gap-3 overflow-x-auto px-4 pt-2 pb-2 sm:mx-0 sm:px-0">
            {recent.map(p => {
              const ev = eventById.get(p.event_id)
              if (!ev) return null
              return (
                <li key={p.id} className="shrink-0">
                  <Link href={`/eventos/${ev.slug}#fotos`} className="block rounded-xl focus-visible:outline-offset-[-3px]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photoUrl(p.thumb_path)}
                      alt={`Foto do desfile ${ev.name}`}
                      width={144}
                      height={144}
                      loading="lazy"
                      decoding="async"
                      className="aspect-square h-36 w-36 rounded-xl border border-line object-cover"
                    />
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>
      )}
      <section className="mb-10">
        <h2 className="mb-3 text-2xl font-bold text-foreground">Próximos eventos</h2>
        <EventList events={upcoming} empty="Nenhum evento marcado ainda" showMapLink photos={byEvent} />
        <p className="mt-3">
          <Link href="/eventos" className="inline-flex min-h-11 items-center font-semibold text-detail underline-offset-4 hover:underline">Ver calendário →</Link>
        </p>
      </section>
      <section className="mb-10">
        <h2 className="mb-3 text-2xl font-bold text-foreground">Placar {year}</h2>
        <RankingTable rows={top} empty="Ainda ninguém tem bottons neste ano" />
        <p className="mt-3">
          <Link href="/placar" className="inline-flex min-h-11 items-center font-semibold text-detail underline-offset-4 hover:underline">Ver placar completo →</Link>
        </p>
      </section>
      <section>
        <h2 className="mb-3 text-2xl font-bold text-foreground">Últimos desfiles</h2>
        <EventList events={past} empty="Nenhum desfile realizado ainda" showBadge photos={byEvent} />
      </section>
    </>
  )
}

export default function Home() {
  return (
    <div className="mx-auto max-w-4xl">
      <Suspense fallback={<HomeHero event={null} cover={null} />}>
        <HomeContent />
      </Suspense>
    </div>
  )
}
