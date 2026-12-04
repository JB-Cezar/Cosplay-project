'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { EventPhoto } from '@/lib/types'
import { nextIndex, photoUrl } from '@/lib/photos'

const SWIPE_MIN = 50

const navBtn =
  'inline-flex size-12 items-center justify-center rounded-full bg-black/60 text-2xl text-white ring-1 ring-white/40 hover:bg-black/80 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-detail'

export function PhotoGallery({ photos, eventName }: { photos: EventPhoto[]; eventName: string }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([])
  const dialogRef = useRef<HTMLDialogElement>(null)
  const startX = useRef<number | null>(null)
  const total = photos.length
  const alt = `Foto do desfile ${eventName}`
  const isOpen = openIndex !== null

  const go = useCallback(
    (delta: number) => setOpenIndex(i => (i === null ? i : nextIndex(i, delta, total))),
    [total],
  )

  const close = useCallback(() => {
    const dialog = dialogRef.current
    if (dialog?.open) dialog.close()
  }, [])

  // Abre o <dialog> modal (foco preso, Esc nativo) e trava o scroll do body.
  useEffect(() => {
    if (!isOpen) return
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [isOpen])

  // Teclado: setas navegam (Esc fecha pelo próprio <dialog>).
  useEffect(() => {
    if (!isOpen) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'ArrowLeft') go(-1)
      else if (e.key === 'ArrowRight') go(1)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [isOpen, go])

  // Pré-carrega a próxima foto.
  useEffect(() => {
    if (openIndex === null || total < 2) return
    const img = new Image()
    img.src = photoUrl(photos[nextIndex(openIndex, 1, total)].path)
  }, [openIndex, photos, total])

  function handleClosed() {
    const i = openIndex
    setOpenIndex(null)
    if (i !== null) thumbRefs.current[i]?.focus()
  }

  const current = openIndex === null ? null : photos[openIndex]

  return (
    <>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
        {photos.map((p, i) => (
          <li key={p.id}>
            <button
              type="button"
              ref={el => {
                thumbRefs.current[i] = el
              }}
              onClick={() => setOpenIndex(i)}
              aria-label={`Abrir foto ${i + 1} de ${total}`}
              className="block w-full rounded-lg focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-detail"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photoUrl(p.thumb_path)}
                alt={alt}
                width={p.width}
                height={p.height}
                loading="lazy"
                decoding="async"
                className="aspect-square w-full rounded-lg bg-surface object-cover"
              />
            </button>
          </li>
        ))}
      </ul>

      {current && (
        <dialog
          ref={dialogRef}
          aria-modal="true"
          aria-label={`Fotos do desfile ${eventName}`}
          onClose={handleClosed}
          className="fixed inset-0 m-0 h-dvh max-h-none w-dvw max-w-none flex-col bg-black/95 p-0 text-white open:flex"
        >
          <div className="flex items-center justify-between p-3">
            <p aria-live="polite" className="text-base font-semibold">
              {(openIndex ?? 0) + 1} / {total}
            </p>
            <button type="button" onClick={close} aria-label="Fechar visualizador" className={navBtn}>
              <span aria-hidden="true">✕</span>
            </button>
          </div>
          <div
            className="relative flex min-h-0 flex-1 items-center justify-center px-1 pb-3"
            style={{ touchAction: 'pan-y' }}
            onPointerDown={e => {
              startX.current = e.clientX
            }}
            onPointerUp={e => {
              if (startX.current === null) return
              const dx = e.clientX - startX.current
              startX.current = null
              if (Math.abs(dx) >= SWIPE_MIN) go(dx < 0 ? 1 : -1)
            }}
            onPointerCancel={() => {
              startX.current = null
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={current.id}
              src={photoUrl(current.path)}
              alt={alt}
              width={current.width}
              height={current.height}
              decoding="async"
              draggable={false}
              className="h-full w-full select-none object-contain"
            />
            {total > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="Foto anterior"
                  className={`${navBtn} absolute left-2 top-1/2 -translate-y-1/2`}
                >
                  <span aria-hidden="true">‹</span>
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="Próxima foto"
                  className={`${navBtn} absolute right-2 top-1/2 -translate-y-1/2`}
                >
                  <span aria-hidden="true">›</span>
                </button>
              </>
            )}
          </div>
        </dialog>
      )}
    </>
  )
}
