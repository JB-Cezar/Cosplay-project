'use client'

import Link from 'next/link'
import { useState } from 'react'

type CalEvent = { name: string; slug: string; starts_at: string }

const MONTHS = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
]
const WEEKDAYS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']
const WEEKDAY_NAMES = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado']

export function MonthCalendar({ events, today }: { events: CalEvent[]; today: string }) {
  const [year, setYear] = useState(Number(today.slice(0, 4)))
  const [month, setMonth] = useState(Number(today.slice(5, 7)) - 1) // 0-11

  function shift(delta: number) {
    const d = new Date(Date.UTC(year, month + delta, 1))
    setYear(d.getUTCFullYear())
    setMonth(d.getUTCMonth())
  }

  const firstWeekday = new Date(Date.UTC(year, month, 1)).getUTCDay()
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
  const prefix = `${year}-${String(month + 1).padStart(2, '0')}-`
  const byDay = new Map<number, CalEvent[]>()
  for (const e of events) {
    if (!e.starts_at.startsWith(prefix)) continue
    const day = Number(e.starts_at.slice(8, 10))
    byDay.set(day, [...(byDay.get(day) ?? []), e])
  }

  const cells: (number | null)[] = [
    ...Array<null>(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ]

  return (
    <div className="rounded-2xl border border-line bg-surface p-3 shadow-sm sm:p-4">
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => shift(-1)}
          aria-label="Mês anterior"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-line-strong bg-surface text-xl font-bold text-foreground hover:bg-accent-soft"
        >
          ‹
        </button>
        <h2 className="text-xl font-bold text-foreground">
          {MONTHS[month][0].toUpperCase() + MONTHS[month].slice(1)} de {year}
        </h2>
        <button
          type="button"
          onClick={() => shift(1)}
          aria-label="Próximo mês"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-line-strong bg-surface text-xl font-bold text-foreground hover:bg-accent-soft"
        >
          ›
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-sm">
        {WEEKDAYS.map((w, i) => (
          <div key={i} className="py-1 font-semibold text-muted" title={WEEKDAY_NAMES[i]}>
            {w}
          </div>
        ))}
        {cells.map((day, i) => {
          if (day === null) return <div key={`b${i}`} />
          const dayEvents = byDay.get(day)
          const isToday = `${prefix}${String(day).padStart(2, '0')}` === today
          const base = 'flex h-11 items-center justify-center rounded-full'
          if (dayEvents) {
            const first = dayEvents[0]
            return (
              <Link
                key={day}
                href={`/eventos/${first.slug}`}
                aria-label={`${day}: ${dayEvents.map(e => e.name).join(', ')}`}
                title={dayEvents.map(e => e.name).join(', ')}
                aria-current={isToday ? 'date' : undefined}
                className={`${base} bg-accent font-bold text-white shadow-sm hover:bg-accent-hover ${isToday ? 'ring-2 ring-detail ring-offset-2 ring-offset-surface' : ''}`}
              >
                {day}
              </Link>
            )
          }
          return (
            <div key={day} aria-current={isToday ? 'date' : undefined} className={`${base} ${isToday ? 'border-2 border-detail font-bold' : ''}`}>
              {day}
            </div>
          )
        })}
      </div>
    </div>
  )
}
