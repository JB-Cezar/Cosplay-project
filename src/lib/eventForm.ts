export interface EventFormData {
  name: string
  starts_at: string
  start_time: string | null
  venue_name: string
  address: string
  map_url: string | null
  description: string | null
}

export type ParsedEventForm = { data: EventFormData } | { error: string }

function text(formData: FormData, key: string): string {
  const v = formData.get(key)
  return typeof v === 'string' ? v.trim() : ''
}

/** Valida e normaliza os campos de texto do formulário de evento (a imagem é tratada à parte). */
export function parseEventForm(formData: FormData): ParsedEventForm {
  const name = text(formData, 'name')
  const starts_at = text(formData, 'starts_at')
  const start_time = text(formData, 'start_time')
  const venue_name = text(formData, 'venue_name')
  const address = text(formData, 'address')
  const map_url = text(formData, 'map_url')
  const description = text(formData, 'description')

  if (!name) return { error: 'Informe o nome do evento' }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(starts_at) || Number.isNaN(Date.parse(starts_at + 'T00:00:00Z'))) {
    return { error: 'Informe uma data válida' }
  }
  if (!venue_name) return { error: 'Informe o local' }
  if (!address) return { error: 'Informe o endereço' }
  if (start_time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(start_time)) {
    return { error: 'Horário inválido' }
  }
  if (map_url && !/^https?:\/\//i.test(map_url)) return { error: 'Link do mapa inválido' }

  return {
    data: {
      name,
      starts_at,
      start_time: start_time || null,
      venue_name,
      address,
      map_url: map_url || null,
      description: description || null,
    },
  }
}
