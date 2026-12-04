import {
  getAllEventsCached,
  getAllParticipationsCached,
  getPersonBySlugCached,
} from '@/lib/data/cached'
import { notFound } from 'next/navigation'
import { BadgeGrid } from '@/components/BadgeGrid'
import s from '../../pagina.module.scss'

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
    <div className={s.pagina}>
      <div className={s.cabecalhoPessoa}>
        <h1 className={s.titulo}>{person.display_name}</h1>
        <p className={s.total}>
          <span aria-hidden="true">🔘</span>
          {badges.length} {badges.length === 1 ? 'botton' : 'bottons'}
        </p>
      </div>
      <BadgeGrid events={badges} />
    </div>
  )
}
