import { readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

// Guarda contra a volta do Tailwind: todo className deve vir de um módulo SCSS
// (ex.: className={s.cartao} ou className={`${s.a} ${ativo ? s.b : ''}`}).

const SRC = path.resolve(__dirname, '..')
const ROOT = path.resolve(SRC, '..')

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name)
    if (statSync(full).isDirectory()) walk(full, out)
    else if (name.endsWith('.tsx')) out.push(full)
  }
  return out
}

/** Conteúdo de cada `className={...}` (com chaves balanceadas). */
function classExpressions(code: string): string[] {
  const out: string[] = []
  const marker = 'className={'
  let at = code.indexOf(marker)
  while (at !== -1) {
    let depth = 1
    let i = at + marker.length
    while (i < code.length && depth > 0) {
      if (code[i] === '{') depth++
      else if (code[i] === '}') depth--
      i++
    }
    out.push(code.slice(at + marker.length, i - 1))
    at = code.indexOf(marker, i)
  }
  return out
}

/** Remove os trechos `${...}` de um template literal, deixando só o texto fixo. */
function templateText(tpl: string): string {
  let text = ''
  for (let i = 0; i < tpl.length; i++) {
    if (tpl[i] === '$' && tpl[i + 1] === '{') {
      let depth = 1
      i += 2
      while (i < tpl.length && depth > 0) {
        if (tpl[i] === '{') depth++
        else if (tpl[i] === '}') depth--
        i++
      }
      i--
    } else text += tpl[i]
  }
  return text
}

/** Texto fixo de classe dentro de uma expressão (deve ser só espaço em branco). */
export function literalClassText(expr: string): string[] {
  const found: string[] = []
  for (const m of expr.matchAll(/`([^`]*)`/g)) found.push(templateText(m[1]))
  // comparações (x === "error") não são classes
  const withoutTemplates = expr.replace(/`[^`]*`/g, '').replace(/[!=]==\s*("[^"]*"|'[^']*')/g, '')
  for (const m of withoutTemplates.matchAll(/"([^"]*)"|'([^']*)'/g)) found.push(m[1] ?? m[2])
  return found.filter(t => t.trim() !== '')
}

describe('literalClassText', () => {
  it('accepts module references and joins', () => {
    expect(literalClassText('s.card')).toEqual([])
    expect(literalClassText('`${s.a} ${on ? s.b : ""}`')).toEqual([])
    expect(literalClassText('[s.a, className].filter(Boolean).join(" ")')).toEqual([])
  })
  it('flags fixed class text', () => {
    expect(literalClassText('`flex ${s.a}`')).toEqual(['flex '])
    expect(literalClassText('on ? "bg-accent" : s.b')).toEqual(['bg-accent'])
    expect(literalClassText('k === "error" ? "text-danger" : s.ok')).toEqual(['text-danger'])
  })
})

describe('no Tailwind left', () => {
  it('has no className="..." string attributes in .tsx files', () => {
    const offenders: string[] = []
    for (const file of walk(SRC)) {
      readFileSync(file, 'utf8')
        .split('\n')
        .forEach((line, i) => {
          if (/className="/.test(line)) offenders.push(`${path.relative(SRC, file)}:${i + 1}`)
        })
    }
    expect(offenders).toEqual([])
  })

  it('has no fixed class text inside className={...} expressions', () => {
    const offenders: string[] = []
    for (const file of walk(SRC)) {
      for (const expr of classExpressions(readFileSync(file, 'utf8'))) {
        const bad = literalClassText(expr)
        if (bad.length) offenders.push(`${path.relative(SRC, file)}: ${bad.join(' | ')}`)
      }
    }
    expect(offenders).toEqual([])
  })

  it('does not depend on tailwindcss', () => {
    const pkg = JSON.parse(readFileSync(path.join(ROOT, 'package.json'), 'utf8'))
    const deps = { ...pkg.dependencies, ...pkg.devDependencies }
    expect(Object.keys(deps).filter(d => d.includes('tailwind'))).toEqual([])
  })
})
