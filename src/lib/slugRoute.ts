/** Tabela + slug de uma página pública de detalhe (/eventos/:slug ou /pessoas/:slug), ou null. */
export type SlugRoute = { table: 'events' | 'people'; slug: string }

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/**
 * Reconhece as rotas públicas de detalhe. `slug` vem decodificado; `valid` diz se tem
 * o formato que `slugify` gera (se não tiver, a página certamente não existe).
 */
export function matchSlugRoute(pathname: string): (SlugRoute & { valid: boolean }) | null {
  const m = /^\/(eventos|pessoas)\/([^/]+)\/?$/.exec(pathname)
  if (!m) return null
  let slug: string
  try {
    slug = decodeURIComponent(m[2])
  } catch {
    slug = m[2]
  }
  return { table: m[1] === 'eventos' ? 'events' : 'people', slug, valid: SLUG.test(slug) }
}
