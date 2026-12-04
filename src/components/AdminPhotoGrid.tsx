"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { photoUrl } from "@/lib/photos";
import { deleteEventPhoto, setEventCover } from "@/lib/data/actions";
import { ConfirmButton } from "@/components/ConfirmButton";
import type { EventPhoto } from "@/lib/types";
import a from "@/components/admin/admin.module.scss";

export function AdminPhotoGrid({
  eventId,
  eventName,
  photos,
  coverId,
}: {
  eventId: string;
  eventName: string;
  photos: EventPhoto[];
  coverId: string | null;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function act(fn: () => Promise<{ error?: string }>) {
    setError(null);
    startTransition(async () => {
      try {
        const res = await fn();
        if (res.error) setError(res.error);
        else router.refresh();
      } catch {
        setError("Não foi possível concluir. Tente novamente.");
      }
    });
  }

  if (photos.length === 0) return <p className={a.suave}>Nenhuma foto ainda.</p>;

  return (
    <div>
      {error && (
        <p role="alert" className={a.erro}>
          {error}
        </p>
      )}
      <ul className={a.gradeFotos}>
        {photos.map((p) => {
          const isCover = p.id === coverId;
          return (
            <li key={p.id} className={a.cartao}>
              <div className={a.relativo}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photoUrl(p.thumb_path)}
                  alt={`Foto do desfile ${eventName}`}
                  width={p.width}
                  height={p.height}
                  loading="lazy"
                  decoding="async"
                  className={a.fotoAdmin}
                />
                {isCover && (
                  <span className={a.seloCapa}>
                    Capa
                  </span>
                )}
              </div>
              {!isCover && (
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => act(() => setEventCover(eventId, p.id))}
                  className={a.botaoContorno}
                >
                  Usar como capa
                </button>
              )}
              <form
                action={() => act(() => deleteEventPhoto(p.id))}
              >
                {/* Evita um segundo toque enquanto a ação anterior ainda está rodando. */}
                <fieldset disabled={pending} className={a.contents}>
                  <ConfirmButton
                    message="Apagar esta foto do site? Ela sai do site em alguns minutos."
                    className={a.larguraTotal}
                  >
                    Apagar
                  </ConfirmButton>
                </fieldset>
              </form>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
