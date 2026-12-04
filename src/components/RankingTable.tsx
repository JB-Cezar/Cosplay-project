import Link from 'next/link'
import type { RankRow } from '@/lib/ranking'
import s from './RankingTable.module.scss'

// Pódio: posições 1–3 (empates repetem a posição, então duas pessoas podem ter 🥇).
const MEDALS: Record<number, { emoji: string; cls: string }> = {
  1: { emoji: '🥇', cls: s.ouro },
  2: { emoji: '🥈', cls: s.prata },
  3: { emoji: '🥉', cls: s.bronze },
}

export function RankingTable({ rows, empty }: { rows: RankRow[]; empty: string }) {
  if (rows.length === 0) return <p className={s.vazio}>{empty}</p>
  return (
    <div className={s.moldura}>
      <table className={s.tabela}>
        <thead>
          <tr>
            <th scope="col" className={s.colPos}>#</th>
            <th scope="col">Nome</th>
            <th scope="col" className={s.colQtd}>
              <span aria-hidden="true">🔘</span>
              <span className={s.srOnly}>Bottons</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(r => {
            const medal = MEDALS[r.position]
            return (
              <tr key={r.person.id} className={medal?.cls}>
                <td className={s.pos}>
                  {medal && (
                    <span aria-hidden="true" className={s.medalha}>
                      {medal.emoji}
                    </span>
                  )}
                  {r.position}º
                </td>
                <td>
                  <Link href={`/pessoas/${r.person.slug}`} className={`${s.nome} ${medal ? s.destaque : ''}`}>
                    {r.person.display_name}
                  </Link>
                </td>
                <td className={s.colQtd}>
                  <span className={s.qtd}>{r.count}</span>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
