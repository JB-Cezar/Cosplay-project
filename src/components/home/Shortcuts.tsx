import Link from 'next/link'
import { shortcutItems } from '@/lib/shortcuts'
import s from './Shortcuts.module.scss'

/** Atalhos da home (ícone + rótulo); levam às seções da própria página. */
export function Shortcuts({ hasMoreEvents, hasPhotos }: { hasMoreEvents: boolean; hasPhotos: boolean }) {
  const items = shortcutItems({ hasMoreEvents, hasPhotos })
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
