import { describe, expect, it } from 'vitest'
import { parseEventForm } from './eventForm'

function fd(values: Record<string, string>): FormData {
  const f = new FormData()
  for (const [k, v] of Object.entries(values)) f.set(k, v)
  return f
}

const valid = { name: ' Anime Fest ', starts_at: '2026-12-20', venue_name: ' Shopping ', address: ' Rua A, 1 ' }

describe('parseEventForm', () => {
  it('trims and nulls empty optionals', () => {
    const r = parseEventForm(fd({ ...valid, start_time: ' ', map_url: '', description: '  ' }))
    expect(r).toEqual({
      data: {
        name: 'Anime Fest',
        starts_at: '2026-12-20',
        start_time: null,
        venue_name: 'Shopping',
        address: 'Rua A, 1',
        map_url: null,
        description: null,
      },
    })
  })

  it.each(['name', 'starts_at', 'venue_name', 'address'])('requires %s', key => {
    expect(parseEventForm(fd({ ...valid, [key]: '   ' }))).toHaveProperty('error')
  })

  it('rejects invalid dates', () => {
    expect(parseEventForm(fd({ ...valid, starts_at: '2026-13-45' }))).toHaveProperty('error')
    expect(parseEventForm(fd({ ...valid, starts_at: '20/12/2026' }))).toHaveProperty('error')
  })

  it('validates map url', () => {
    expect(parseEventForm(fd({ ...valid, map_url: 'javascript:alert(1)' }))).toEqual({ error: 'Link do mapa inválido' })
    expect(parseEventForm(fd({ ...valid, map_url: 'maps.google.com/x' }))).toEqual({ error: 'Link do mapa inválido' })
    const r = parseEventForm(fd({ ...valid, map_url: ' https://maps.app.goo.gl/x ' }))
    expect(r).toMatchObject({ data: { map_url: 'https://maps.app.goo.gl/x' } })
  })

  it('keeps valid time', () => {
    expect(parseEventForm(fd({ ...valid, start_time: '14:30' }))).toMatchObject({ data: { start_time: '14:30' } })
    expect(parseEventForm(fd({ ...valid, start_time: '25:00' }))).toHaveProperty('error')
  })
})
