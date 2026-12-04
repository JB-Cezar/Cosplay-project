import {
  getAllEventsCached,
  getAllParticipationsCached,
  getPersonBySlugCached,
} from '@/lib/data/cached'
import { notFound } from 'next/navigation'
import { BadgeGrid } from '@/components/BadgeGrid'

// Rota bloqueante de propósito: assim um slug inexistente responde 404 de verdade (não 200 em streaming).
export const instant = false

export default async function PersonPage({ params }: PageProps<'/pessoas/[slug]'>) {
  const { slug } = await params
  const person = await getPersonBySlugCached(slug)
  if (!person) notFound()

  const [events, participations] = await Promise.all([
    getAllEventsCached(),
    getAllParticipationsCached(),
  ])
  const ids = new Set(participations.filter(p => p.person_id === person.id).map(p => p.event_id))
  const badges = events.filter(e => ids.has(e.id)) // já em ordem de data

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-8 rounded-2xl border border-line bg-surface px-5 py-6 shadow-sm">
        <h1 className="text-3xl font-bold text-foreground break-words">{person.display_name}</h1>
        <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-botton-soft px-4 py-1.5 text-lg font-semibold text-botton">
          <span aria-hidden="true">🔘</span>
          {badges.length} {badges.length === 1 ? 'botton' : 'bottons'}
        </p>
      </div>
      <BadgeGrid events={badges} />
    </div>
  )
}
