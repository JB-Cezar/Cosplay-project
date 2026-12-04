import type { ReactNode } from 'react'
import s from './SectionTitle.module.scss'

/** Título de seção rosa, centralizado entre linhas; emoji opcional em cima. */
export function SectionTitle({
  as: Tag = 'h2',
  icon,
  id,
  children,
}: {
  as?: 'h1' | 'h2' | 'h3'
  icon?: string
  id?: string
  children: ReactNode
}) {
  return (
    <div className={s.wrap}>
      {icon && (
        <span aria-hidden="true" className={s.icon}>
          {icon}
        </span>
      )}
      <Tag id={id} className={`${s.title} ${s[Tag]}`}>
        {children}
      </Tag>
    </div>
  )
}
