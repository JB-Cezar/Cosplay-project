'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { EventPhoto } from '@/lib/types'
import { nextIndex, photoUrl } from '@/lib/photos'
import s from './PhotoGallery.module.scss'

const SWIPE_MIN = 50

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
      <ul className={s.grade}>
        {photos.map((p, i) => (
          <li key={p.id}>
            <button
              type="button"
              ref={el => {
                thumbRefs.current[i] = el
              }}
              onClick={() => setOpenIndex(i)}
              aria-label={`Abrir foto ${i + 1} de ${total}`}
              className={s.miniatura}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photoUrl(p.thumb_path)}
                alt={alt}
                width={p.width}
                height={p.height}
                loading="lazy"
                decoding="async"
                className={s.miniFoto}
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
          className={s.dialogo}
        >
          <div className={s.barra}>
            <p aria-live="polite" className={s.contador}>
              {(openIndex ?? 0) + 1} / {total}
            </p>
            <button type="button" onClick={close} aria-label="Fechar visualizador" className={s.navBtn}>
              <span aria-hidden="true">✕</span>
            </button>
          </div>
          <div
            className={s.palco}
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
              className={s.fotoGrande}
            />
            {total > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="Foto anterior"
                  className={`${s.navBtn} ${s.anterior}`}
                >
                  <span aria-hidden="true">‹</span>
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="Próxima foto"
                  className={`${s.navBtn} ${s.proxima}`}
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
