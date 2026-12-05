import Link from 'next/link'
import s from './SiteFooter.module.scss'

/** Rodapé rosa com o nome do grupo e o link discreto para o admin. */
export function SiteFooter() {
  return (
    <footer className={s.footer}>
      <div className={s.inner}>
        <p className={s.nome}>
          Desfiles Cosplay Cuiabá <span aria-hidden="true">✨</span>
        </p>
        <p className={s.texto}>Feito para a comunidade cosplay de Cuiabá</p>
        <Link href="/admin" className={s.admin}>
          Área das organizadoras
        </Link>
      </div>
    </footer>
  )
}
