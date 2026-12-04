import { readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const SRC = path.resolve(__dirname, '..')
const ALLOWED = new Set([
  path.join(SRC, 'styles', '_tokens.scss'),
  path.join(SRC, 'app', 'globals.css'), // sai na Task 7
])

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name)
    if (statSync(full).isDirectory()) walk(full, out)
    else if (/\.(scss|tsx)$/.test(name)) out.push(full)
  }
  return out
}

const SCSS_LINE_COMMENT = /\/\/.*$/
const HEX = /#[0-9a-fA-F]{3,8}\b/

describe('colors live only in _tokens.scss', () => {
  it('has no hex color literals in other .scss or .tsx files', () => {
    const offenders: string[] = []
    for (const file of walk(SRC)) {
      if (ALLOWED.has(file)) continue
      const lines = readFileSync(file, 'utf8').split('\n')
      lines.forEach((line, i) => {
        const code = file.endsWith('.scss') ? line.replace(SCSS_LINE_COMMENT, '') : line
        if (HEX.test(code)) offenders.push(`${path.relative(SRC, file)}:${i + 1}`)
      })
    }
    expect(offenders).toEqual([])
  })
})
