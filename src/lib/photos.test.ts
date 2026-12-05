import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { EventPhoto } from "./types";
import {
  carouselPhotos,
  eventCover,
  isValidPhotoPath,
  latestEventWithPhotos,
  nextIndex,
  photosByEvent,
  photoUrl,
  sortRecentPhotos,
  validatePhotoBatch,
} from "./photos";

const E = (id: string, starts_at: string, cover: string | null = null, cover_image: string | null = null) => ({
  id, slug: id, name: id, starts_at, start_time: null, venue_name: "v", address: "a",
  map_url: null, description: null, badge_image: null, cover_photo_id: cover, cover_image,
});
const P = (id: string, event_id: string, created_at: string) => ({
  id, event_id, path: `${event_id}/${id}.webp`, thumb_path: `${event_id}/${id}-thumb.webp`,
  width: 1600, height: 1200, created_at,
});
const photos = [
  P("p2", "e1", "2026-11-02T00:00:00Z"),
  P("p1", "e1", "2026-11-01T00:00:00Z"),
  P("p3", "e2", "2026-12-01T00:00:00Z"),
];
const by = photosByEvent(photos);

describe("photoUrl", () => {
  const old = process.env.NEXT_PUBLIC_SUPABASE_URL;
  beforeEach(() => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://abc.supabase.co";
  });
  afterEach(() => {
    if (old === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    else process.env.NEXT_PUBLIC_SUPABASE_URL = old;
  });
  it("monta a URL pública", () => {
    expect(photoUrl("e1/a.webp")).toBe(
      "https://abc.supabase.co/storage/v1/object/public/photos/e1/a.webp",
    );
  });
});

describe("photosByEvent", () => {
  it("ordena por created_at asc e depois id", () => {
    expect(by.get("e1")!.map((p) => p.id)).toEqual(["p1", "p2"]);
    const tie = photosByEvent([P("b", "e1", "2026-01-01T00:00:00Z"), P("a", "e1", "2026-01-01T00:00:00Z")]);
    expect(tie.get("e1")!.map((p) => p.id)).toEqual(["a", "b"]);
  });
});

describe("eventCover", () => {
  it("foto marcada como capa vence a imagem de capa", () => {
    expect(eventCover(E("e1", "2026-10-01", "p2", "capa-e1.webp"), by)).toEqual({ kind: "foto", photo: by.get("e1")![1] });
  });
  it("imagem de capa vence a primeira foto quando nenhuma foto foi escolhida", () => {
    expect(eventCover(E("e1", "2026-10-01", null, "capa-e1.webp"), by)).toEqual({ kind: "imagem", path: "capa-e1.webp" });
    expect(eventCover(E("e1", "2026-10-01", "gone", "capa-e1.webp"), by)).toEqual({ kind: "imagem", path: "capa-e1.webp" });
  });
  it("evento futuro sem fotos usa a imagem de capa", () => {
    expect(eventCover(E("e9", "2027-01-01", null, "capa-e9.webp"), by)).toEqual({ kind: "imagem", path: "capa-e9.webp" });
  });
  it("sem imagem de capa cai para a primeira foto; sem nada, null", () => {
    expect(eventCover(E("e1", "2026-10-01"), by)).toEqual({ kind: "foto", photo: by.get("e1")![0] });
    expect(eventCover(E("e9", "2026-10-01"), by)).toBeNull();
  });
});

describe("sortRecentPhotos / latestEventWithPhotos", () => {
  const events = [E("e1", "2026-10-01"), E("e2", "2026-09-01"), E("e3", "2027-01-01")];
  it("ordena pela data do evento e ignora eventos futuros", () => {
    const late = P("p4", "e2", "2026-12-10T00:00:00Z");
    const all = [...photos, late, P("p5", "e3", "2026-12-11T00:00:00Z")];
    expect(sortRecentPhotos(all, events, "2026-12-04", 10).map((p) => p.id)).toEqual(["p2", "p1", "p4", "p3"]);
    expect(sortRecentPhotos(all, events, "2026-12-04", 2).map((p) => p.id)).toEqual(["p2", "p1"]);
  });
  it("acha o evento mais recente com fotos", () => {
    expect(latestEventWithPhotos(events, by, "2026-12-04")!.id).toBe("e1");
    expect(latestEventWithPhotos([E("e9", "2026-10-01")], by, "2026-12-04")).toBeNull();
  });
});

describe("isValidPhotoPath", () => {
  const id = "0f8fad5b-d9cb-469f-a165-70867728950e";
  it("aceita só o formato esperado", () => {
    expect(isValidPhotoPath(`e1/${id}.webp`, "e1")).toBe(true);
    expect(isValidPhotoPath(`e1/${id}-thumb.jpg`, "e1")).toBe(true);
    expect(isValidPhotoPath(`e2/${id}.webp`, "e1")).toBe(false);
    expect(isValidPhotoPath(`e1/../e2/${id}.webp`, "e1")).toBe(false);
    expect(isValidPhotoPath(`e1/${id}.png`, "e1")).toBe(false);
  });
});

describe("validatePhotoBatch", () => {
  const EID = "11111111-1111-4111-8111-111111111111";
  const U = "22222222-2222-4222-8222-222222222222";
  const item = (over = {}) => ({
    path: `${EID}/${U}.webp`,
    thumbPath: `${EID}/${U}-thumb.webp`,
    width: 1600,
    height: 1200,
    ...over,
  });
  it("aceita um lote válido", () => {
    expect(validatePhotoBatch([item()], EID)).toBeNull();
    expect(validatePhotoBatch(Array.from({ length: 30 }, () => item()), EID)).toBeNull();
  });
  it("recusa lote vazio", () => {
    expect(validatePhotoBatch([], EID)).not.toBeNull();
  });
  it("recusa 31 itens", () => {
    expect(validatePhotoBatch(Array.from({ length: 31 }, () => item()), EID)).not.toBeNull();
  });
  it("recusa dimensão 0, fracionária ou acima de 4000", () => {
    expect(validatePhotoBatch([item({ width: 0 })], EID)).not.toBeNull();
    expect(validatePhotoBatch([item({ height: 1.5 })], EID)).not.toBeNull();
    expect(validatePhotoBatch([item({ height: 4001 })], EID)).not.toBeNull();
  });
  it("recusa caminho inválido", () => {
    expect(validatePhotoBatch([item({ path: "../x.webp" })], EID)).not.toBeNull();
    expect(validatePhotoBatch([item({ thumbPath: `${U}/${U}.webp` })], EID)).not.toBeNull();
  });
  it("recusa entrada que não é lista", () => {
    expect(validatePhotoBatch(null as never, EID)).not.toBeNull();
  });
});

describe("nextIndex", () => {
  it("avança e volta em círculo", () => {
    expect(nextIndex(0, 1, 5)).toBe(1);
    expect(nextIndex(4, 1, 5)).toBe(0);
    expect(nextIndex(0, -1, 5)).toBe(4);
    expect(nextIndex(2, -1, 5)).toBe(1);
  });
  it("lida com total 1 e total 0", () => {
    expect(nextIndex(0, 1, 1)).toBe(0);
    expect(nextIndex(0, -1, 1)).toBe(0);
    expect(nextIndex(0, 1, 0)).toBe(0);
  });
});

describe("carouselPhotos", () => {
  const p = (id: string, c: string) =>
    ({ id, event_id: "e", path: `e/${id}.webp`, thumb_path: `e/${id}-thumb.webp`, width: 1, height: 1, created_at: c }) as EventPhoto;
  const ps = [p("b", "2026-01-02T00:00:00Z"), p("a", "2026-01-01T00:00:00Z"), p("c", "2026-01-03T00:00:00Z")];

  it("puts the cover first, then the rest by created_at asc", () => {
    expect(carouselPhotos(ps, "c").map((x) => x.id)).toEqual(["c", "a", "b"]);
  });
  it("without cover keeps created_at asc", () => {
    expect(carouselPhotos(ps, null).map((x) => x.id)).toEqual(["a", "b", "c"]);
  });
  it("ignores a cover id that is not in the list", () => {
    expect(carouselPhotos(ps, "zzz").map((x) => x.id)).toEqual(["a", "b", "c"]);
  });
  it("respects the limit", () => {
    expect(carouselPhotos(ps, "a", 2).map((x) => x.id)).toEqual(["a", "b"]);
  });
  it("returns empty for no photos", () => {
    expect(carouselPhotos([], null)).toEqual([]);
  });
});
