import type { EventPhoto, EventRow } from "@/lib/types";

export function photoUrl(path: string): string {
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/photos/${path}`;
}

/** Agrupa por evento; cada lista fica da foto mais antiga para a mais nova (desempate por id). */
export function photosByEvent(photos: EventPhoto[]): Map<string, EventPhoto[]> {
  const map = new Map<string, EventPhoto[]>();
  const sorted = [...photos].sort(
    (a, b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id),
  );
  for (const p of sorted) {
    const list = map.get(p.event_id);
    if (list) list.push(p);
    else map.set(p.event_id, [p]);
  }
  return map;
}

export type Cover = { kind: "foto"; photo: EventPhoto } | { kind: "imagem"; path: string };

/**
 * Capa que aparece no site: foto marcada "Usar como capa" > imagem de capa (cartaz)
 * > primeira foto do desfile > null (flor).
 */
export function eventCover(
  event: Pick<EventRow, "id" | "cover_photo_id" | "cover_image">,
  byEvent: Map<string, EventPhoto[]>,
): Cover | null {
  const list = byEvent.get(event.id) ?? [];
  const chosen = event.cover_photo_id ? list.find((p) => p.id === event.cover_photo_id) : undefined;
  if (chosen) return { kind: "foto", photo: chosen };
  if (event.cover_image) return { kind: "imagem", path: event.cover_image };
  return list[0] ? { kind: "foto", photo: list[0] } : null;
}

/** Fotos de eventos já ocorridos (starts_at <= today), por data do evento desc e depois created_at desc. */
export function sortRecentPhotos(
  photos: EventPhoto[],
  events: Pick<EventRow, "id" | "starts_at">[],
  today: string,
  limit: number,
): EventPhoto[] {
  const dates = new Map(events.filter((e) => e.starts_at <= today).map((e) => [e.id, e.starts_at]));
  return photos
    .filter((p) => dates.has(p.event_id))
    .sort(
      (a, b) =>
        dates.get(b.event_id)!.localeCompare(dates.get(a.event_id)!) ||
        b.created_at.localeCompare(a.created_at),
    )
    .slice(0, limit);
}

/** Evento mais recente (já ocorrido) que tem fotos. */
export function latestEventWithPhotos(
  events: EventRow[],
  byEvent: Map<string, EventPhoto[]>,
  today: string,
): EventRow | null {
  let best: EventRow | null = null;
  for (const e of events) {
    if (e.starts_at > today || !byEvent.get(e.id)?.length) continue;
    if (!best || e.starts_at > best.starts_at) best = e;
  }
  return best;
}

const FILE_RE = /^[0-9a-f-]{36}(-thumb)?\.(webp|jpg)$/;

/** Verdadeiro só para `{eventId}/{uuid}(-thumb)?.(webp|jpg)`. */
export function isValidPhotoPath(path: string, eventId: string): boolean {
  const prefix = `${eventId}/`;
  return path.startsWith(prefix) && FILE_RE.test(path.slice(prefix.length));
}

export type PhotoInput = { path: string; thumbPath: string; width: number; height: number };

const MAX_BATCH = 30;
const MAX_DIMENSION = 4000;

/** Devolve a mensagem de erro (pt-BR) do primeiro problema do lote, ou null se estiver válido. */
export function validatePhotoBatch(items: PhotoInput[], eventId: string): string | null {
  if (!Array.isArray(items) || items.length === 0) return "Nenhuma foto para salvar.";
  if (items.length > MAX_BATCH) return "Envie no máximo 30 fotos por vez.";
  for (const it of items) {
    if (!it || typeof it !== "object") return "Foto inválida.";
    for (const d of [it.width, it.height]) {
      if (!Number.isInteger(d) || d < 1 || d > MAX_DIMENSION) return "Dimensões de foto inválidas.";
    }
    if (
      typeof it.path !== "string" ||
      typeof it.thumbPath !== "string" ||
      !isValidPhotoPath(it.path, eventId) ||
      !isValidPhotoPath(it.thumbPath, eventId)
    ) {
      return "Caminho de foto inválido.";
    }
  }
  return null;
}

/** Índice vizinho, circular. */
export function nextIndex(i: number, delta: number, total: number): number {
  if (total <= 0) return 0;
  return (((i + delta) % total) + total) % total;
}

/** Fotos do banner: a capa primeiro (se estiver na lista), depois as outras por created_at asc; no máximo `limit`. */
export function carouselPhotos(eventPhotos: EventPhoto[], coverId: string | null, limit = 5): EventPhoto[] {
  const sorted = [...eventPhotos].sort((a, b) => a.created_at.localeCompare(b.created_at));
  const cover = coverId ? sorted.find((p) => p.id === coverId) : undefined;
  const ordered = cover ? [cover, ...sorted.filter((p) => p !== cover)] : sorted;
  return ordered.slice(0, limit);
}
