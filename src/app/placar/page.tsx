import Link from 'next/link'
import { Suspense } from 'react'
import { connection } from 'next/server'
import { RankingTable } from '@/components/RankingTable'
import {
  getAllEventsCached,
  getAllParticipationsCached,
  getAllPeopleCached,
} from '@/lib/data/cached'
import { todayInCuiaba, yearOf } from '@/lib/dates'
import { rank, rankingYears } from '@/lib/ranking'

export const metadata = { title: 'Placar | Desfiles Cosplay Cuiabá' }

async function Scoreboard({ searchParams }: Pick<PageProps<'/placar'>, 'searchParams'>) {
  await connection()
  const { ano } = await searchParams
  const raw = Array.isArray(ano) ? ano[0] : ano
  const currentYear = yearOf(todayInCuiaba())
  const [events, people, participations] = await Promise.all([
    getAllEventsCached(),
    getAllPeopleCached(),
    getAllParticipationsCached(),
  ])
  const years = rankingYears(events, currentYear)
  let selected: number | 'all' = currentYear
  if (raw === 'todos') selected = 'all'
  else if (raw && /^\d{4}$/.test(raw) && years.includes(Number(raw))) selected = Number(raw)

  const rows = rank(people, events, participations, selected)
  const tabs: { key: string; label: string; value: number | 'all' }[] = [
    ...years.map(y => ({ key: String(y), label: String(y), value: y as number | 'all' })),
    { key: 'todos', label: 'Todos os tempos', value: 'all' },
  ]

  return (
    <>
      <nav aria-label="Ano" className="mb-6 flex flex-wrap gap-2">
        {tabs.map(t => (
          <Link
            key={t.key}
            href={`/placar?ano=${t.key}`}
            aria-current={t.value === selected ? 'page' : undefined}
            className={`inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold ${
              t.value === selected
                ? 'border-accent bg-accent text-white'
                : 'border-line-strong bg-surface text-foreground hover:bg-accent-soft'
            }`}
          >
            {t.label}
          </Link>
        ))}
      </nav>
      <RankingTable
        rows={rows}
        empty={
          selected === 'all'
            ? 'Ainda ninguém tem bottons'
            : 'Ainda ninguém tem bottons neste ano'
        }
      />
    </>
  )
}

export default function ScoreboardPage(props: PageProps<'/placar'>) {
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-3xl font-bold text-foreground">Placar de bottons</h1>
      <Suspense fallback={<p className="text-muted">Carregando...</p>}>
        <Scoreboard searchParams={props.searchParams} />
      </Suspense>
    </div>
  )
}
