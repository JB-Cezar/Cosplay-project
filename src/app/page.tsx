import Link from 'next/link'
import { Suspense } from 'react'
import { connection } from 'next/server'
import { EventList } from '@/components/EventCard'
import { RankingTable } from '@/components/RankingTable'
import {
  getAllEventsCached,
  getAllParticipationsCached,
  getAllPeopleCached,
} from '@/lib/data/cached'
import { isUpcoming, todayInCuiaba, yearOf } from '@/lib/dates'
import { rank } from '@/lib/ranking'

async function HomeContent() {
  await connection() // "hoje" depende do momento da requisição
  const today = todayInCuiaba()
  const [events, people, participations] = await Promise.all([
    getAllEventsCached(),
    getAllPeopleCached(),
    getAllParticipationsCached(),
  ])
  const upcoming = events.filter(e => isUpcoming(e, today)).slice(0, 3) // já em ordem asc
  const past = events.filter(e => !isUpcoming(e, today)).reverse().slice(0, 4)
  const year = yearOf(today)
  const top = rank(people, events, participations, year).slice(0, 10)

  return (
    <>
      <section className="mb-10">
        <h2 className="mb-3 text-2xl font-bold text-foreground">Próximos eventos</h2>
        <EventList events={upcoming} empty="Nenhum evento marcado ainda" showMapLink />
        <p className="mt-3">
          <Link href="/eventos" className="inline-flex min-h-11 items-center font-semibold text-accent underline-offset-4 hover:underline">Ver calendário →</Link>
        </p>
      </section>
      <section className="mb-10">
        <h2 className="mb-3 text-2xl font-bold text-foreground">Placar {year}</h2>
        <RankingTable rows={top} empty="Ainda ninguém tem bottons neste ano" />
        <p className="mt-3">
          <Link href="/placar" className="inline-flex min-h-11 items-center font-semibold text-accent underline-offset-4 hover:underline">Ver placar completo →</Link>
        </p>
      </section>
      <section>
        <h2 className="mb-3 text-2xl font-bold text-foreground">Últimos desfiles</h2>
        <EventList events={past} empty="Nenhum desfile realizado ainda" showBadge />
      </section>
    </>
  )
}

export default function Home() {
  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-10 rounded-2xl border border-line bg-surface px-5 py-6 shadow-sm">
        <h1 className="text-3xl font-bold text-foreground sm:text-4xl">
          Desfiles Cosplay Cuiabá <span aria-hidden="true">✨</span>
        </h1>
        <p className="mt-2 text-muted">
          Calendário dos desfiles, placar do ano e a coleção de bottons de cada cosplayer.
        </p>
      </div>
      <Suspense fallback={<p className="text-muted">Carregando...</p>}>
        <HomeContent />
      </Suspense>
    </div>
  )
}
