import Link from 'next/link'
import { formatEventDate } from '@/lib/dates'
import { photoUrl } from '@/lib/photos'
import type { EventPhoto, EventRow } from '@/lib/types'

export function HomeHero({ event, cover }: { event: EventRow | null; cover: EventPhoto | null }) {
  if (!event || !cover) {
    return (
      <div className="mb-10 rounded-2xl bg-gradient-to-br from-accent via-[#4f46e5] to-detail-deep px-5 py-8 shadow-sm sm:py-12">
        <h1 className="text-3xl font-bold text-white sm:text-4xl">
          Desfiles Cosplay Cuiabá <span aria-hidden="true">✨</span>
        </h1>
        <p className="mt-2 max-w-xl text-white/90">
          Calendário dos desfiles, placar do ano e a coleção de bottons de cada cosplayer.
        </p>
      </div>
    )
  }
  return (
    <section
      aria-label="Destaque"
      className="relative mb-10 flex h-[min(60vh,520px)] min-h-[320px] items-end overflow-hidden rounded-2xl bg-surface shadow-sm"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photoUrl(cover.path)}
        alt={`Foto do desfile ${event.name}`}
        width={cover.width}
        height={cover.height}
        decoding="async"
        fetchPriority="high"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent"
      />
      <div className="relative w-full p-5 sm:p-8">
        <h1 className="text-sm font-semibold text-white">
          Desfiles Cosplay Cuiabá <span aria-hidden="true">✨</span>
          <span className="sr-only"> — último desfile</span>
        </h1>
        <h2 className="mt-1 text-3xl font-bold break-words text-white sm:text-4xl">{event.name}</h2>
        <p className="mt-1 font-semibold text-white">{formatEventDate(event.starts_at)}</p>
        <Link
          href={`/eventos/${event.slug}#fotos`}
          className="mt-4 inline-flex min-h-11 items-center rounded-full bg-accent px-6 font-bold text-white hover:bg-accent-hover"
        >
          Ver fotos
        </Link>
      </div>
    </section>
  )
}
