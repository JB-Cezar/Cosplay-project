import type { EventRow } from './types'

export function todayInCuiaba(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Cuiaba' }).format(now)
}

export function isUpcoming(event: Pick<EventRow, 'starts_at'>, today: string): boolean {
  return event.starts_at >= today
}

/** Presença só pode ser registrada em eventos de hoje ou do passado (datas YYYY-MM-DD, fuso de Cuiabá). */
export function canRecordAttendance(event: Pick<EventRow, 'starts_at'>, today: string): boolean {
  return event.starts_at <= today
}

export function yearOf(date: string): number {
  return Number(date.slice(0, 4))
}

/** Formata uma data pura (YYYY-MM-DD) em pt-BR, sem deslocar por fuso. */
export function formatEventDate(date: string): string {
  return new Date(date + 'T00:00:00Z').toLocaleDateString('pt-BR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}
