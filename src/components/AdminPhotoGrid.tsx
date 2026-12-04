"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { photoUrl } from "@/lib/photos";
import { deleteEventPhoto, setEventCover } from "@/lib/data/actions";
import { ConfirmButton } from "@/components/ConfirmButton";
import type { EventPhoto } from "@/lib/types";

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

  if (photos.length === 0) return <p className="text-muted">Nenhuma foto ainda.</p>;

  return (
    <div>
      {error && (
        <p role="alert" className="mb-3 font-semibold text-danger">
          {error}
        </p>
      )}
      <ul className="grid grid-cols-2 gap-3">
        {photos.map((p) => {
          const isCover = p.id === coverId;
          return (
            <li key={p.id} className="flex flex-col gap-2 rounded-2xl border border-line bg-surface p-2">
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photoUrl(p.thumb_path)}
                  alt={`Foto do desfile ${eventName}`}
                  width={p.width}
                  height={p.height}
                  loading="lazy"
                  decoding="async"
                  className="aspect-square w-full rounded-xl object-cover"
                />
                {isCover && (
                  <span className="absolute left-2 top-2 rounded-full bg-detail-deep px-3 py-1 text-sm font-bold text-white">
                    Capa
                  </span>
                )}
              </div>
              {!isCover && (
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => act(() => setEventCover(eventId, p.id))}
                  className="min-h-11 rounded-full border-2 border-detail px-3 text-sm font-semibold text-detail disabled:opacity-60"
                >
                  Usar como capa
                </button>
              )}
              <form
                action={() => act(() => deleteEventPhoto(p.id))}
              >
                {/* Evita um segundo toque enquanto a ação anterior ainda está rodando. */}
                <fieldset disabled={pending} className="contents">
                  <ConfirmButton
                    message="Apagar esta foto do site? Ela sai do site em alguns minutos."
                    className="min-h-11 w-full rounded-full border-2 border-danger bg-surface px-3 text-sm font-semibold text-danger hover:bg-danger/5 disabled:opacity-60"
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
