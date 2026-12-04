import { Suspense } from 'react'
import { connection } from 'next/server'
import { RankingTable } from '@/components/RankingTable'
import { Button } from '@/components/ui/Button'
import {
  getAllEventsCached,
  getAllParticipationsCached,
  getAllPeopleCached,
} from '@/lib/data/cached'
import { todayInCuiaba, yearOf } from '@/lib/dates'
import { rank, rankingYears } from '@/lib/ranking'
import s from '../pagina.module.scss'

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
      <nav aria-label="Ano" className={s.abas}>
        {tabs.map(t => {
          const ativa = t.value === selected
          return (
            <Button
              key={t.key}
              variant="contorno"
              href={`/placar?ano=${t.key}`}
              aria-current={ativa ? 'page' : undefined}
              className={ativa ? s.abaAtiva : undefined}
            >
              {t.label}
            </Button>
          )
        })}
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
    <div className={s.estreita}>
      <h1 className={s.titulo}>Placar</h1>
      <Suspense fallback={<p className={s.carregando}>Carregando...</p>}>
        <Scoreboard searchParams={props.searchParams} />
      </Suspense>
    </div>
  )
}
