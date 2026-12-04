import Link from 'next/link'
import { formatEventDate } from '@/lib/dates'
import type { EventRow } from '@/lib/types'
import { BadgeImage } from './BadgeImage'

export function BadgeGrid({ events }: { events: EventRow[] }) {
  if (events.length === 0) {
    return <p className="text-muted">Ainda não tem bottons.</p>
  }
  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
      {events.map(e => (
        <li key={e.id}>
          <Link href={`/eventos/${e.slug}`} className="flex h-full flex-col items-center gap-2 rounded-2xl border border-line bg-surface p-3 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-accent hover:shadow-md">
            <BadgeImage path={e.badge_image} alt={e.name} size={96} />
            <span className="text-sm font-semibold break-words">{e.name}</span>
            <span className="text-xs text-muted">{formatEventDate(e.starts_at)}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
