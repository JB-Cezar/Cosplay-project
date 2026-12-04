import type { Person } from '@/lib/types'

export function normalizeName(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

export function cleanDisplayName(s: string): string {
  return s.replace(/\s+/g, ' ').trim()
}

function levenshtein(a: string, b: string): number {
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost)
    }
    prev = cur
  }
  return prev[b.length]
}

export function findSimilar(name: string, people: Person[]): Person[] {
  const n = normalizeName(name)
  if (!n) return []
  return people.filter(p => {
    const m = normalizeName(p.display_name)
    if (!m) return false
    if (m === n || m.includes(n) || n.includes(m)) return true
    return n.length >= 4 && m.length >= 4 && levenshtein(n, m) <= 2
  })
}

export const MAX_NAME_LENGTH = 60

export function validateDisplayName(raw: string): { name: string } | { error: string } {
  const name = cleanDisplayName(raw)
  if (!name) return { error: 'Digite um nome.' }
  if (name.length > MAX_NAME_LENGTH) return { error: 'Nome muito longo (máx. 60 caracteres).' }
  return { name }
}
