import Link from 'next/link'
import { Suspense } from 'react'
import { connection } from 'next/server'
import { EventList } from '@/components/EventCard'
import { EventInfoTriple } from '@/components/event/EventInfoTriple'
import { HeroCarousel } from '@/components/home/HeroCarousel'
import { Shortcuts } from '@/components/home/Shortcuts'
import { Podium } from '@/components/Podium'
import { Button } from '@/components/ui/Button'
import { SectionTitle } from '@/components/ui/SectionTitle'
import {
  getAllEventPhotosCached,
  getAllEventsCached,
  getAllParticipationsCached,
  getAllPeopleCached,
} from '@/lib/data/cached'
import { isUpcoming, todayInCuiaba, yearOf } from '@/lib/dates'
import { nextUpcomingEvent } from '@/lib/nextEvent'
import { carouselPhotos, latestEventWithPhotos, photosByEvent, photoUrl, sortRecentPhotos } from '@/lib/photos'
import { rank } from '@/lib/ranking'
import s from './page.module.scss'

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
  const slides = heroEvent ? carouselPhotos(byEvent.get(heroEvent.id) ?? [], heroEvent.cover_photo_id) : []
  const recent = sortRecentPhotos(allPhotos, events, today, 8)
  const eventById = new Map(events.map(e => [e.id, e]))
  const next = nextUpcomingEvent(events, today)
  const more = events.filter(e => isUpcoming(e, today) && e !== next).slice(0, 2) // já em ordem asc
  const past = events.filter(e => !isUpcoming(e, today)).reverse().slice(0, 4)
  const year = yearOf(today)
  const ranking = rank(people, events, participations, year)

  return (
    <>
      <HeroCarousel event={heroEvent} slides={slides} />
      <Shortcuts hasMoreEvents={more.length > 0} hasPhotos={recent.length > 0} />

      <section className={s.secao} aria-labelledby="proximo-desfile">
        <SectionTitle id="proximo-desfile">Próximo desfile</SectionTitle>
        {next ? (
          <EventInfoTriple event={next} showEventLink />
        ) : (
          <p className={s.vazio}>Nenhum desfile marcado ainda — fique de olho!</p>
        )}
      </section>

      {more.length > 0 && (
        <section className={`${s.secao} ${s.ancora}`} id="mais-eventos" aria-labelledby="mais-eventos-titulo">
          <SectionTitle id="mais-eventos-titulo">Mais eventos</SectionTitle>
          <EventList events={more} empty="" showMapLink photos={byEvent} />
          <p className={s.acao}>
            <Button variant="contorno" href="/eventos">
              Ver calendário
            </Button>
          </p>
        </section>
      )}

      {recent.length > 0 && (
        <section className={`${s.secao} ${s.ancora}`} id="fotos-recentes" aria-labelledby="fotos-recentes-titulo">
          <SectionTitle id="fotos-recentes-titulo">Fotos recentes</SectionTitle>
          <ul className={s.faixa}>
            {recent.map(p => {
              const ev = eventById.get(p.event_id)
              if (!ev) return null
              return (
                <li key={p.id} className={s.faixaItem}>
                  <Link href={`/eventos/${ev.slug}#fotos`} className={s.miniatura}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photoUrl(p.thumb_path)}
                      alt={`Foto do desfile ${ev.name}`}
                      width={144}
                      height={144}
                      loading="lazy"
                      decoding="async"
                      className={s.miniFoto}
                    />
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      <section className={`${s.secao} ${s.ancora}`} id="podio" aria-labelledby="placar-titulo">
        <SectionTitle id="placar-titulo">Placar {year}</SectionTitle>
        <Podium rows={ranking} empty="Ainda ninguém tem bottons neste ano" />
        <p className={s.acao}>
          <Button variant="roxo" href="/placar">
            Ver placar completo
          </Button>
        </p>
      </section>

      <section className={s.secao} aria-labelledby="ultimos-desfiles">
        <SectionTitle id="ultimos-desfiles">Últimos desfiles</SectionTitle>
        <EventList events={past} empty="Nenhum desfile realizado ainda" showBadge photos={byEvent} />
      </section>
    </>
  )
}

export default function Home() {
  return (
    <div className={s.pagina}>
      <Suspense fallback={<HeroCarousel event={null} slides={[]} />}>
        <HomeContent />
      </Suspense>
    </div>
  )
}
