"use client";

import { startTransition, useActionState, useState, type FormEvent } from "react";
import { saveEvent } from "@/lib/data/actions";
import { BADGE_MAX_SIDE, fitWithin } from "@/lib/image";
import type { EventRow } from "@/lib/types";

const field = "min-h-12 rounded-xl border bg-surface px-3 py-3 font-normal";
const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const QUALITY = 0.85;
const SERVER_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];

function toBlob(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

/**
 * Reduz a foto no navegador (lado maior até 1024px) antes do envio, para que fotos de
 * celular caibam no limite. WebP quando o navegador sabe gerar; senão PNG ou JPEG.
 * Se não der para decodificar, devolve o arquivo original (o servidor valida de novo).
 */
async function shrinkImage(file: File): Promise<File> {
  if (file.type === "image/gif") return file; // preserva animação; o servidor checa o tamanho
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    return file;
  }
  try {
    const { width, height } = fitWithin(bitmap.width, bitmap.height, BADGE_MAX_SIDE);
    if (!width || !height) return file;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, width, height);

    let blob = await toBlob(canvas, "image/webp", QUALITY);
    if (!blob || blob.type !== "image/webp") {
      // Navegador sem WebP: PNG mantém a transparência; se ficar grande, JPEG com fundo branco.
      blob = await toBlob(canvas, "image/png");
      if (!blob || blob.size > MAX_IMAGE_BYTES) {
        ctx.globalCompositeOperation = "destination-over";
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);
        blob = await toBlob(canvas, "image/jpeg", QUALITY);
      }
    }
    if (!blob) return file;
    const fitsAlready = bitmap.width === width && bitmap.height === height;
    // Já era pequena e num formato aceito: mantém o original (evita perder qualidade à toa).
    if (fitsAlready && SERVER_TYPES.includes(file.type) && file.size <= blob.size) return file;
    const ext = blob.type === "image/webp" ? "webp" : blob.type === "image/png" ? "png" : "jpg";
    return new File([blob], `botton.${ext}`, { type: blob.type });
  } finally {
    bitmap.close();
  }
}

type Values = {
  name: string;
  starts_at: string;
  start_time: string;
  venue_name: string;
  address: string;
  map_url: string;
  description: string;
};

export function EventForm({
  event,
  badgeSrc,
}: {
  event?: EventRow;
  badgeSrc?: string | null;
}) {
  // Campos controlados + envio sem <form action>: o React não limpa o formulário
  // depois de um erro do servidor, então nada do que foi digitado se perde.
  const [values, setValues] = useState<Values>(() => ({
    name: event?.name ?? "",
    starts_at: event?.starts_at ?? "",
    start_time: event?.start_time?.slice(0, 5) ?? "",
    venue_name: event?.venue_name ?? "",
    address: event?.address ?? "",
    map_url: event?.map_url ?? "",
    description: event?.description ?? "",
  }));
  const [localError, setLocalError] = useState<string | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [state, action, pending] = useActionState<{ error?: string }, FormData>(
    async (_prev, formData) => saveEvent(formData),
    {},
  );
  const busy = pending || preparing;
  const error = localError ?? state.error;

  function bind(key: keyof Values) {
    return {
      name: key,
      value: values[key],
      onChange: (e: { target: { value: string } }) => {
        const value = e.target.value;
        setValues((v) => ({ ...v, [key]: value }));
      },
    };
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setLocalError(null);
    const formData = new FormData(e.currentTarget);
    const file = formData.get("badge");
    if (file instanceof File && file.size > 0) {
      if (!file.type.startsWith("image/")) {
        setLocalError("O arquivo deve ser uma imagem");
        return;
      }
      setPreparing(true);
      try {
        const small = await shrinkImage(file);
        if (small.size > MAX_IMAGE_BYTES) {
          setLocalError("A imagem deve ter no máximo 2 MB");
          return;
        }
        formData.set("badge", small, small.name);
      } finally {
        setPreparing(false);
      }
    }
    startTransition(() => action(formData));
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      {event && <input type="hidden" name="id" value={event.id} />}
      <label className="flex flex-col gap-1 font-semibold">
        Nome *
        <input {...bind("name")} required className={field} />
      </label>
      <label className="flex flex-col gap-1 font-semibold">
        Data *
        <input {...bind("starts_at")} type="date" required className={field} />
      </label>
      <label className="flex flex-col gap-1 font-semibold">
        Horário
        <input {...bind("start_time")} type="time" className={field} />
      </label>
      <label className="flex flex-col gap-1 font-semibold">
        Local *
        <input {...bind("venue_name")} required className={field} />
      </label>
      <label className="flex flex-col gap-1 font-semibold">
        Endereço *
        <input {...bind("address")} required className={field} />
      </label>
      <label className="flex flex-col gap-1 font-semibold">
        Link do mapa
        <input
          {...bind("map_url")}
          type="url"
          inputMode="url"
          placeholder="https://"
          className={field}
        />
      </label>
      <label className="flex flex-col gap-1 font-semibold">
        Descrição
        <textarea {...bind("description")} rows={4} className={field} />
      </label>
      <div className="flex flex-col gap-2">
        <label htmlFor="badge" className="font-semibold">Botton (imagem)</label>
        {badgeSrc && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={badgeSrc} alt="Botton atual" className="h-24 w-24 rounded-full border-2 border-line-strong object-contain shadow-[0_2px_6px_rgb(0_0_0/0.5)] ring-1 ring-botton/30" />
        )}
        <input
          id="badge"
          name="badge"
          type="file"
          accept="image/*"
          onChange={() => setLocalError(null)}
          className="min-h-12 rounded-xl border border-dashed bg-surface p-2 font-normal file:mr-3 file:min-h-10 file:rounded-full file:border-0 file:bg-botton-soft file:px-4 file:font-semibold file:text-botton"
        />
        <p className="text-sm font-normal text-muted">
          {badgeSrc
            ? "Escolha outra imagem para substituir a atual. Fotos grandes são reduzidas automaticamente."
            : "Pode usar foto do celular: ela é reduzida automaticamente."}
        </p>
      </div>
      {error && (
        <p role="alert" className="text-danger">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={busy}
        className="min-h-12 rounded-full bg-accent px-5 py-3 font-bold text-white shadow-sm hover:bg-accent-hover disabled:opacity-60"
      >
        {preparing ? "Preparando imagem…" : pending ? "Salvando…" : "Salvar"}
      </button>
    </form>
  );
}
