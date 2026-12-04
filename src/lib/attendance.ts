/** Diferença entre as presenças atuais e as desejadas (ambas sem duplicatas após o dedupe). */
export function diffAttendance(
  current: string[],
  next: string[],
): { toAdd: string[]; toRemove: string[] } {
  const cur = new Set(current)
  const nxt = new Set(next)
  return {
    toAdd: [...nxt].filter((id) => !cur.has(id)),
    toRemove: [...cur].filter((id) => !nxt.has(id)),
  }
}
