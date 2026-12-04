import { Suspense } from 'react'
import { connection } from 'next/server'
import { EventList } from '@/components/EventCard'
import { MonthCalendar } from '@/components/MonthCalendar'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { getAllEventPhotosCached, getAllEventsCached } from '@/lib/data/cached'
import { photosByEvent } from '@/lib/photos'
import { isUpcoming, todayInCuiaba } from '@/lib/dates'
import s from '../pagina.module.scss'

export const metadata = { title: 'Eventos | Desfiles Cosplay Cuiabá' }

async function EventsContent() {
  await connection()
  const today = todayInCuiaba()
  const [events, allPhotos] = await Promise.all([getAllEventsCached(), getAllEventPhotosCached()])
  const byEvent = photosByEvent(allPhotos)
  const upcoming = events.filter(e => isUpcoming(e, today))
  const past = events.filter(e => !isUpcoming(e, today)).reverse()
  const calendarEvents = events.map(e => ({ name: e.name, slug: e.slug, starts_at: e.starts_at }))

  return (
    <>
      <MonthCalendar events={calendarEvents} today={today} />
      <section className={s.secao} aria-labelledby="proximos">
        <SectionTitle id="proximos">Próximos</SectionTitle>
        <EventList events={upcoming} empty="Nenhum evento marcado ainda" showMapLink photos={byEvent} />
      </section>
      <section className={s.secao} aria-labelledby="anteriores">
        <SectionTitle id="anteriores">Já aconteceram</SectionTitle>
        <EventList events={past} empty="Nenhum desfile realizado ainda" showBadge photos={byEvent} />
      </section>
    </>
  )
}

export default function EventsPage() {
  return (
    <div className={s.pagina}>
      <h1 className={s.titulo}>Eventos</h1>
      <Suspense fallback={<p className={s.carregando}>Carregando...</p>}>
        <EventsContent />
      </Suspense>
    </div>
  )
}
