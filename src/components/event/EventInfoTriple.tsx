import { formatEventDate } from '@/lib/dates'
import { mapLink } from '@/lib/maps'
import type { EventRow } from '@/lib/types'
import { Button } from '../ui/Button'
import { SectionTitle } from '../ui/SectionTitle'
import s from './EventInfoTriple.module.scss'

/** Três blocos do evento: O QUE / QUANDO / ONDE (empilhados no celular, 3 colunas no tablet+). */
export function EventInfoTriple({
  event,
  headingLevel = 'h3',
  showEventLink = false,
}: {
  event: EventRow
  headingLevel?: 'h2' | 'h3'
  showEventLink?: boolean
}) {
  return (
    <div className={s.triplo}>
      <div className={s.bloco}>
        <SectionTitle as={headingLevel} icon="⭐">
          O que
        </SectionTitle>
        <p className={s.nome}>{event.name}</p>
        {event.description && <p className={s.descricao}>{event.description}</p>}
        {showEventLink && (
          <Button variant="roxo" href={`/eventos/${event.slug}`}>
            Ver evento
          </Button>
        )}
      </div>
      <div className={s.bloco}>
        <SectionTitle as={headingLevel} icon="📅">
          Quando
        </SectionTitle>
        <p className={s.quando}>
          {formatEventDate(event.starts_at)}
          {event.start_time && (
            <>
              <br />
              {event.start_time.slice(0, 5)}
            </>
          )}
        </p>
      </div>
      <div className={s.bloco}>
        <SectionTitle as={headingLevel} icon="📍">
          Onde
        </SectionTitle>
        <p className={s.local}>{event.venue_name}</p>
        {event.address && <p className={s.endereco}>{event.address}</p>}
        <Button variant="rosa" href={mapLink(event)} external>
          Ver no mapa
        </Button>
      </div>
    </div>
  )
}
