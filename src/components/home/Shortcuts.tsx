import Link from 'next/link'
import s from './Shortcuts.module.scss'

/** Atalhos da home (ícone + rótulo). "Fotos" só aparece quando há fotos recentes. */
export function Shortcuts({ hasPhotos }: { hasPhotos: boolean }) {
  const items = [
    { href: '/eventos', icon: '📅', label: 'Eventos' },
    { href: '/placar', icon: '🏆', label: 'Placar' },
    ...(hasPhotos ? [{ href: '#fotos-recentes', icon: '📸', label: 'Fotos' }] : []),
  ]
  return (
    <nav aria-label="Atalhos" className={s.atalhos}>
      <ul className={s.lista}>
        {items.map(i => (
          <li key={i.href}>
            <Link href={i.href} className={s.item}>
              <span aria-hidden="true" className={s.icone}>
                {i.icon}
              </span>
              {i.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
