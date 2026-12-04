import { Suspense } from 'react'
import { connection } from 'next/server'
import { EventList } from '@/components/EventCard'
import { MonthCalendar } from '@/components/MonthCalendar'
import { getAllEventsCached } from '@/lib/data/cached'
import { isUpcoming, todayInCuiaba } from '@/lib/dates'

export const metadata = { title: 'Eventos | Desfiles Cosplay Cuiabá' }

async function EventsContent() {
  await connection()
  const today = todayInCuiaba()
  const events = await getAllEventsCached()
  const upcoming = events.filter(e => isUpcoming(e, today))
  const past = events.filter(e => !isUpcoming(e, today)).reverse()
  const calendarEvents = events.map(e => ({ name: e.name, slug: e.slug, starts_at: e.starts_at }))

  return (
    <>
      <MonthCalendar events={calendarEvents} today={today} />
      <section className="mt-10">
        <h2 className="mb-3 text-2xl font-bold text-foreground">Próximos</h2>
        <EventList events={upcoming} empty="Nenhum evento marcado ainda" showMapLink />
      </section>
      <section className="mt-10">
        <h2 className="mb-3 text-2xl font-bold text-foreground">Anteriores</h2>
        <EventList events={past} empty="Nenhum desfile realizado ainda" showBadge />
      </section>
    </>
  )
}

export default function EventsPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-3xl font-bold text-foreground">Eventos</h1>
      <Suspense fallback={<p className="text-muted">Carregando...</p>}>
        <EventsContent />
      </Suspense>
    </div>
  )
}
