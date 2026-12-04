'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useId, useState } from 'react'
import s from './MainNav.module.scss'

const LINKS = [
  { href: '/', label: 'Início' },
  { href: '/eventos', label: 'Eventos' },
  { href: '/placar', label: 'Placar' },
] as const

function isActive(href: string, pathname: string | null): boolean {
  if (!pathname) return false
  return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`)
}

/** Menu sem estado: usado como fallback enquanto usePathname suspende. */
export function NavShell({
  pathname,
  open = false,
  onToggle,
  onNavigate,
  listId = 'menu-principal',
}: {
  pathname: string | null
  open?: boolean
  onToggle?: () => void
  onNavigate?: () => void
  listId?: string
}) {
  return (
    <nav aria-label="Principal" className={s.nav}>
      <button
        type="button"
        className={s.toggle}
        aria-expanded={open}
        aria-controls={listId}
        onClick={onToggle}
      >
        <span aria-hidden="true">{open ? '✕' : '☰'}</span>
        <span className={s.srOnly}>{open ? 'Fechar menu' : 'Abrir menu'}</span>
      </button>
      <ul id={listId} className={`${s.list} ${open ? s.open : ''}`}>
        {LINKS.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              className={s.link}
              aria-current={isActive(l.href, pathname) ? 'page' : undefined}
              onClick={onNavigate}
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export function MainNav() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [lastPath, setLastPath] = useState(pathname)
  const listId = useId()

  // fecha quando a rota muda
  if (pathname !== lastPath) {
    setLastPath(pathname)
    setOpen(false)
  }

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <NavShell
      pathname={pathname}
      open={open}
      listId={listId}
      onToggle={() => setOpen((o) => !o)}
      onNavigate={() => setOpen(false)}
    />
  )
}
