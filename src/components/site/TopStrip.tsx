import Link from 'next/link'
import { Suspense } from 'react'
import { connection } from 'next/server'
import { getAllEventsCached } from '@/lib/data/cached'
import { formatEventDate, todayInCuiaba } from '@/lib/dates'
import { nextUpcomingEvent } from '@/lib/nextEvent'
import { AdminAware } from './AdminAware'
import s from './TopStrip.module.scss'

const SITE_NAME = 'Desfiles Cosplay Cuiabá'

async function NextEventText() {
  await connection() // "hoje" depende do momento da requisição
  let next: Awaited<ReturnType<typeof getAllEventsCached>>[number] | null = null
  try {
    next = nextUpcomingEvent(await getAllEventsCached(), todayInCuiaba())
  } catch {
    next = null
  }
  if (!next) return <span>{SITE_NAME}</span>
  return (
    <Link href={`/eventos/${next.slug}`} className={s.link}>
      Próximo desfile <span aria-hidden="true">•</span> {next.name}{' '}
      <span aria-hidden="true">•</span> {formatEventDate(next.starts_at)}
    </Link>
  )
}

/** Faixa roxa no topo: próximo desfile no site público, "Área das organizadoras" no admin. */
export function TopStrip() {
  return (
    <div className={s.strip}>
      <p className={s.inner}>
        <Suspense fallback={<span>{SITE_NAME}</span>}>
          <AdminAware admin={<span>Área das organizadoras</span>}>
            <Suspense fallback={<span>{SITE_NAME}</span>}>
              <NextEventText />
            </Suspense>
          </AdminAware>
        </Suspense>
      </p>
    </div>
  )
}
