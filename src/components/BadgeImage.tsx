import { badgeUrl } from '@/lib/data/queries'
import s from './BadgeImage.module.scss'

export function BadgeImage({
  path,
  alt,
  size = 64,
}: {
  path: string | null
  alt: string
  size?: number
}) {
  const url = badgeUrl(path)
  const style = { width: size, height: size }
  if (!url) {
    return (
      <span aria-hidden="true" style={style} className={`${s.botton} ${s.vazio}`}>
        🔘
      </span>
    )
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} alt={alt} style={style} className={s.botton} loading="lazy" />
}
