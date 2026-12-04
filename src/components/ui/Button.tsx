import Link from 'next/link'
import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from 'react'
import s from './Button.module.scss'

export type ButtonVariant = 'roxo' | 'rosa' | 'contorno'

type Common = { variant?: ButtonVariant; className?: string }
type AsLink = Common & AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; external?: boolean }
type AsButton = Common & ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined; external?: never }

/** Botão "carimbo". Com `href` vira link (externo abre em nova aba). */
export function Button(props: AsLink | AsButton) {
  const { variant = 'roxo', className, ...rest } = props
  const cls = [s.botao, s[variant], className].filter(Boolean).join(' ')

  if (rest.href !== undefined) {
    const { href, external, ...anchor } = rest as AsLink
    if (external) {
      return <a href={href} target="_blank" rel="noopener noreferrer" className={cls} {...anchor} />
    }
    return <Link href={href} className={cls} {...anchor} />
  }
  const { type = 'button', ...button } = rest as AsButton
  return <button type={type} className={cls} {...button} />
}
