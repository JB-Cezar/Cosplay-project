"use client";

import { startTransition, useActionState, useState, type FormEvent } from "react";
import { saveEvent } from "@/lib/data/actions";
import { BADGE_MAX_SIDE, COVER_MAX_SIDE, fitWithin } from "@/lib/image";
import type { EventRow } from "@/lib/types";
import a from "@/components/admin/admin.module.scss";

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const QUALITY = 0.85;
const SERVER_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];

function toBlob(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

/**
 * Reduz a foto no navegador (lado maior até `maxSide`) antes do envio, para que fotos de
 * celular caibam no limite. WebP quando o navegador sabe gerar; senão PNG ou JPEG.
 * Se não der para decodificar, devolve o arquivo original (o servidor valida de novo).
 */
async function shrinkImage(file: File, maxSide: number, baseName: string): Promise<File> {
  if (file.type === "image/gif") return file; // preserva animação; o servidor checa o tamanho
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    return file;
  }
  try {
    const { width, height } = fitWithin(bitmap.width, bitmap.height, maxSide);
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
        ctx.fillStyle = "white";
        ctx.fillRect(0, 0, width, height);
        blob = await toBlob(canvas, "image/jpeg", QUALITY);
      }
    }
    if (!blob) return file;
    const fitsAlready = bitmap.width === width && bitmap.height === height;
    // Já era pequena e num formato aceito: mantém o original (evita perder qualidade à toa).
    if (fitsAlready && SERVER_TYPES.includes(file.type) && file.size <= blob.size) return file;
    const ext = blob.type === "image/webp" ? "webp" : blob.type === "image/png" ? "png" : "jpg";
    return new File([blob], `${baseName}.${ext}`, { type: blob.type });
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

// Campos de imagem do formulário: botton e capa (cartaz do evento).
const IMAGE_FIELDS = [
  { name: "badge", maxSide: BADGE_MAX_SIDE, baseName: "botton" },
  { name: "cover", maxSide: COVER_MAX_SIDE, baseName: "capa" },
] as const;

export function EventForm({
  event,
  badgeSrc,
  coverSrc,
}: {
  event?: EventRow;
  badgeSrc?: string | null;
  coverSrc?: string | null;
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
    for (const field of IMAGE_FIELDS) {
      const file = formData.get(field.name);
      if (!(file instanceof File) || file.size === 0) continue;
      if (!file.type.startsWith("image/")) {
        setLocalError("O arquivo deve ser uma imagem");
        return;
      }
      setPreparing(true);
      try {
        const small = await shrinkImage(file, field.maxSide, field.baseName);
        if (small.size > MAX_IMAGE_BYTES) {
          setLocalError("A imagem deve ter no máximo 2 MB");
          return;
        }
        formData.set(field.name, small, small.name);
      } finally {
        setPreparing(false);
      }
    }
    startTransition(() => action(formData));
  }

  return (
    <form onSubmit={onSubmit} className={a.pilha}>
      {event && <input type="hidden" name="id" value={event.id} />}
      <label className={a.rotulo}>
        Nome *
        <input {...bind("name")} required className={a.campo} />
      </label>
      <label className={a.rotulo}>
        Data *
        <input {...bind("starts_at")} type="date" required className={a.campo} />
      </label>
      <label className={a.rotulo}>
        Horário
        <input {...bind("start_time")} type="time" className={a.campo} />
      </label>
      <label className={a.rotulo}>
        Local *
        <input {...bind("venue_name")} required className={a.campo} />
      </label>
      <label className={a.rotulo}>
        Endereço *
        <input {...bind("address")} required className={a.campo} />
      </label>
      <label className={a.rotulo}>
        Link do mapa
        <input
          {...bind("map_url")}
          type="url"
          inputMode="url"
          placeholder="https://"
          className={a.campo}
        />
      </label>
      <label className={a.rotulo}>
        Descrição
        <textarea {...bind("description")} rows={4} className={a.campo} />
      </label>
      <div className={a.pilhaPequena}>
        <label htmlFor="badge" className={a.forte}>Botton (imagem)</label>
        {badgeSrc && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={badgeSrc} alt="Botton atual" className={a.bottonAtual} />
        )}
        <input
          id="badge"
          name="badge"
          type="file"
          accept="image/*"
          onChange={() => setLocalError(null)}
          className={a.arquivo}
        />
        <p className={a.suave}>
          {badgeSrc
            ? "Escolha outra imagem para substituir a atual. Fotos grandes são reduzidas automaticamente."
            : "Pode usar foto do celular: ela é reduzida automaticamente."}
        </p>
      </div>
      <div className={a.pilhaPequena}>
        <label htmlFor="cover" className={a.forte}>Imagem de capa</label>
        {coverSrc && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={coverSrc} alt="Capa atual" className={a.capaAtual} />
        )}
        <input
          id="cover"
          name="cover"
          type="file"
          accept="image/*"
          onChange={() => setLocalError(null)}
          className={a.arquivo}
        />
        <p className={a.suave}>
          Cartaz ou panfleto do evento. Aparece no cartão e no topo da página do evento, mesmo antes
          da data. Se depois você marcar uma foto do desfile como capa, ela aparece no lugar.
        </p>
        {coverSrc && (
          <label className={a.marcar}>
            <input type="checkbox" name="remove_cover" className={a.caixa} />
            Remover imagem de capa
          </label>
        )}
      </div>
      {error && (
        <p role="alert" className={a.erro}>
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={busy}
        className={a.botaoRoxo}
      >
        {preparing ? "Preparando imagem…" : pending ? "Salvando…" : "Salvar"}
      </button>
    </form>
  );
}
