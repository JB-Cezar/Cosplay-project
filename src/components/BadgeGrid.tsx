import Link from 'next/link'
import { formatEventDate } from '@/lib/dates'
import type { EventRow } from '@/lib/types'
import { BadgeImage } from './BadgeImage'
import s from './BadgeGrid.module.scss'

export function BadgeGrid({ events }: { events: EventRow[] }) {
  if (events.length === 0) {
    return <p className={s.vazio}>Ainda não tem bottons.</p>
  }
  return (
    <ul className={s.grade}>
      {events.map(e => (
        <li key={e.id}>
          <Link href={`/eventos/${e.slug}`} className={s.item}>
            <BadgeImage path={e.badge_image} alt={e.name} size={96} />
            <span className={s.nome}>{e.name}</span>
            <span className={s.data}>{formatEventDate(e.starts_at)}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
