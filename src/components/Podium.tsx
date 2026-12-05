import Link from 'next/link'
import { podiumSteps, type RankRow } from '@/lib/ranking'
import s from './Podium.module.scss'

// Degraus: a lista segue a ordem 1º, 2º, 3º (leitor de tela); o CSS desenha 2º | 1º | 3º.
const STEP: Record<number, { emoji: string; cls: string }> = {
  1: { emoji: '🥇', cls: s.primeiro },
  2: { emoji: '🥈', cls: s.segundo },
  3: { emoji: '🥉', cls: s.terceiro },
}

export function Podium({ rows, empty }: { rows: RankRow[]; empty: string }) {
  const steps = podiumSteps(rows)
  if (steps.length === 0) return <p className={s.vazio}>{empty}</p>
  return (
    <ol className={s.podio}>
      {steps.map(step => {
        const look = STEP[step.position]
        return (
          <li key={step.position} className={`${s.lugar} ${look.cls}`}>
            <ul className={s.nomes}>
              {step.rows.map(r => (
                <li key={r.person.id} className={s.pessoa}>
                  <Link href={`/pessoas/${r.person.slug}`} className={s.nome}>
                    {r.person.display_name}
                  </Link>
                  <span className={s.qtd}>
                    {r.count} <span aria-hidden="true">🔘</span>
                    <span className={s.srOnly}>{r.count === 1 ? 'botton' : 'bottons'}</span>
                  </span>
                </li>
              ))}
            </ul>
            <div className={s.degrau}>
              <span aria-hidden="true" className={s.medalha}>
                {look.emoji}
              </span>
              <span className={s.posicao}>
                {step.position}º<span className={s.srOnly}> lugar</span>
              </span>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
