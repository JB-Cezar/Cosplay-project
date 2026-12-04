import { badgeUrl } from '@/lib/data/queries'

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
      <span
        aria-hidden="true"
        style={style}
        className="flex shrink-0 items-center justify-center rounded-full border-2 border-line-strong bg-[radial-gradient(circle_at_35%_30%,#5b4a9a_0%,var(--color-botton-soft)_55%,#1a1333_100%)] text-xl shadow-[0_2px_6px_rgb(0_0_0/0.5),inset_0_-3px_6px_rgb(109_40_217/0.18)] ring-1 ring-botton/30"
      >
        🔘
      </span>
    )
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} alt={alt} style={style} className="shrink-0 rounded-full border-2 border-line-strong object-cover shadow-[0_2px_6px_rgb(0_0_0/0.5)] ring-1 ring-botton/30" loading="lazy" />
}
