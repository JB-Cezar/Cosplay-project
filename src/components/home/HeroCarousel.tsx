'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { formatEventDate } from '@/lib/dates'
import { nextIndex, photoUrl } from '@/lib/photos'
import type { EventPhoto, EventRow } from '@/lib/types'
import s from './HeroCarousel.module.scss'

const INTERVALO_MS = 5000
const SITE_NAME = 'Desfiles Cosplay Cuiabá'

/** Banner do topo da home: fotos do último desfile passando sozinhas, ou degradê se não houver fotos. */
export function HeroCarousel({ event, slides }: { event: EventRow | null; slides: EventPhoto[] }) {
  const [atual, setAtual] = useState(0)
  const [pausado, setPausado] = useState(false)
  const [movimentoReduzido, setMovimentoReduzido] = useState(false)
  const total = slides.length
  const rodando = total > 1 && !pausado && !movimentoReduzido

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setMovimentoReduzido(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (!rodando) return
    const id = window.setInterval(() => setAtual(i => nextIndex(i, 1, total)), INTERVALO_MS)
    return () => window.clearInterval(id)
  }, [rodando, total])

  if (!event || total === 0) {
    return (
      <div className={`${s.hero} ${s.estatico}`}>
        <div className={s.texto}>
          <h1 className={s.titulo}>
            {SITE_NAME} <span aria-hidden="true">✨</span>
          </h1>
          <p className={s.sub}>Calendário dos desfiles, placar do ano e a coleção de bottons de cada cosplayer.</p>
        </div>
      </div>
    )
  }

  const idx = Math.min(atual, total - 1)

  return (
    <section
      className={s.hero}
      aria-roledescription="carrossel"
      aria-label={`Fotos do desfile ${event.name}`}
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
      onFocus={() => setPausado(true)}
      onBlur={e => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setPausado(false)
      }}
    >
      <div className={s.slides} aria-live={rodando ? 'off' : 'polite'}>
        {slides.map((p, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={p.id}
            src={photoUrl(p.path)}
            alt={i === idx ? `Foto ${i + 1} de ${total} do desfile ${event.name}` : ''}
            aria-hidden={i === idx ? undefined : true}
            width={p.width}
            height={p.height}
            decoding="async"
            fetchPriority={i === 0 ? 'high' : undefined}
            loading={i === 0 ? undefined : 'lazy'}
            className={`${s.slide} ${i === idx ? s.ativo : ''}`}
          />
        ))}
      </div>
      <div aria-hidden="true" className={s.sombra} />
      <div className={s.texto}>
        <h1 className={s.srOnly}>{SITE_NAME}</h1>
        <p className={s.selo}>Último desfile</p>
        <h2 className={s.evento}>
          <Link href={`/eventos/${event.slug}#fotos`} className={s.eventoLink}>
            {event.name}
          </Link>
        </h2>
        <p className={s.data}>{formatEventDate(event.starts_at)}</p>
      </div>
      {total > 1 && (
        <>
          <button
            type="button"
            className={`${s.seta} ${s.anterior}`}
            aria-label="Foto anterior"
            onClick={() => setAtual(i => nextIndex(i, -1, total))}
          >
            <span aria-hidden="true">‹</span>
          </button>
          <button
            type="button"
            className={`${s.seta} ${s.proxima}`}
            aria-label="Próxima foto"
            onClick={() => setAtual(i => nextIndex(i, 1, total))}
          >
            <span aria-hidden="true">›</span>
          </button>
          <div className={s.bolinhas}>
            {slides.map((p, i) => (
              <button
                key={p.id}
                type="button"
                className={s.bolinha}
                aria-label={`Ir para a foto ${i + 1}`}
                aria-current={i === idx ? 'true' : undefined}
                onClick={() => setAtual(i)}
              />
            ))}
          </div>
        </>
      )}
    </section>
  )
}
