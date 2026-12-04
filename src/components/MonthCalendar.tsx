'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Button } from './ui/Button'
import s from './MonthCalendar.module.scss'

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
    <div className={s.calendario}>
      <div className={s.topo}>
        <Button variant="contorno" onClick={() => shift(-1)} aria-label="Mês anterior" className={s.seta}>
          ‹
        </Button>
        <h2 className={s.mes}>
          {MONTHS[month]} de {year}
        </h2>
        <Button variant="contorno" onClick={() => shift(1)} aria-label="Próximo mês" className={s.seta}>
          ›
        </Button>
      </div>
      <div className={s.grade}>
        {WEEKDAYS.map((w, i) => (
          <div key={i} className={s.semana} title={WEEKDAY_NAMES[i]}>
            {w}
          </div>
        ))}
        {cells.map((day, i) => {
          if (day === null) return <div key={`b${i}`} />
          const dayEvents = byDay.get(day)
          const isToday = `${prefix}${String(day).padStart(2, '0')}` === today
          const cls = [s.dia, isToday ? s.hoje : ''].join(' ')
          if (dayEvents) {
            const first = dayEvents[0]
            return (
              <Link
                key={day}
                href={`/eventos/${first.slug}`}
                aria-label={`${day}: ${dayEvents.map(e => e.name).join(', ')}`}
                title={dayEvents.map(e => e.name).join(', ')}
                aria-current={isToday ? 'date' : undefined}
                className={`${cls} ${s.comEvento}`}
              >
                {day}
              </Link>
            )
          }
          return (
            <div key={day} aria-current={isToday ? 'date' : undefined} className={cls}>
              {day}
            </div>
          )
        })}
      </div>
    </div>
  )
}
