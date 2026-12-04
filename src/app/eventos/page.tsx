import { Suspense } from 'react'
import { connection } from 'next/server'
import { EventList } from '@/components/EventCard'
import { MonthCalendar } from '@/components/MonthCalendar'
import { getAllEventPhotosCached, getAllEventsCached } from '@/lib/data/cached'
import { photosByEvent } from '@/lib/photos'
import { isUpcoming, todayInCuiaba } from '@/lib/dates'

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
      <section className="mt-10">
        <h2 className="mb-3 text-2xl font-bold text-foreground">Próximos</h2>
        <EventList events={upcoming} empty="Nenhum evento marcado ainda" showMapLink photos={byEvent} />
      </section>
      <section className="mt-10">
        <h2 className="mb-3 text-2xl font-bold text-foreground">Anteriores</h2>
        <EventList events={past} empty="Nenhum desfile realizado ainda" showBadge photos={byEvent} />
      </section>
    </>
  )
}

export default function EventsPage() {
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="mb-6 text-3xl font-bold text-foreground">Eventos</h1>
      <Suspense fallback={<p className="text-muted">Carregando...</p>}>
        <EventsContent />
      </Suspense>
    </div>
  )
}
