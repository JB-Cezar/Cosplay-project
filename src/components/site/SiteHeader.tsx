import Link from 'next/link'
import { Suspense } from 'react'
import { MainNav, NavShell } from './MainNav'
import s from './SiteHeader.module.scss'

/** Cabeçalho fixo no topo: logo em texto + menu principal. */
export function SiteHeader() {
  return (
    <header className={s.header}>
      <div className={s.inner}>
        <Link href="/" className={s.logo}>
          <span className={s.rosa}>Desfiles</span> <span className={s.ciano}>Cosplay</span>{' '}
          <span className={s.claro}>Cuiabá</span>
        </Link>
        <Suspense fallback={<NavShell pathname={null} />}>
          <MainNav />
        </Suspense>
      </div>
    </header>
  )
}
