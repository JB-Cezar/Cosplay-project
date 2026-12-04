import Link from 'next/link'
import type { RankRow } from '@/lib/ranking'

// Pódio: posições 1–3 (empates repetem a posição, então duas pessoas podem ter 🥇).
const MEDALS: Record<number, { emoji: string; row: string }> = {
  1: { emoji: '🥇', row: 'bg-gold-soft' },
  2: { emoji: '🥈', row: 'bg-silver-soft' },
  3: { emoji: '🥉', row: 'bg-bronze-soft' },
}

export function RankingTable({ rows, empty }: { rows: RankRow[]; empty: string }) {
  if (rows.length === 0) return <p className="text-muted">{empty}</p>
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-line bg-accent-soft text-sm text-foreground">
            <th scope="col" className="w-20 py-2 pl-4 font-semibold">#</th>
            <th scope="col" className="py-2 font-semibold">Nome</th>
            <th scope="col" className="py-2 pr-4 text-right font-semibold">
              <span aria-hidden="true">🔘</span>
              <span className="sr-only">Bottons</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(r => {
            const medal = MEDALS[r.position]
            return (
              <tr key={r.person.id} className={`border-b border-line last:border-b-0 ${medal?.row ?? ''}`}>
                <td className="py-1 pl-4 font-bold whitespace-nowrap tabular-nums">
                  {medal && (
                    <span aria-hidden="true" className="mr-1 text-xl">
                      {medal.emoji}
                    </span>
                  )}
                  {r.position}º
                </td>
                <td className="py-1">
                  <Link
                    href={`/pessoas/${r.person.slug}`}
                    className={`inline-flex min-h-11 items-center break-words underline-offset-4 hover:text-detail hover:underline ${
                      medal ? 'font-bold' : 'font-medium'
                    }`}
                  >
                    {r.person.display_name}
                  </Link>
                </td>
                <td className="py-1 pr-4 text-right">
                  <span className="inline-flex min-w-9 justify-center rounded-full bg-botton-soft px-2.5 py-0.5 font-bold text-botton tabular-nums">
                    {r.count}
                  </span>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
