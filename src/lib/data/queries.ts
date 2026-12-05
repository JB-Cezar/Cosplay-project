import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { EventPhoto, EventRow, Participation, Person } from "@/lib/types";

const EVENT_COLUMNS =
  "id, slug, name, starts_at, start_time, venue_name, address, map_url, description, badge_image, cover_photo_id, cover_image";
const PERSON_COLUMNS = "id, slug, display_name";

// Cliente anônimo, sem cookies: mantém as páginas públicas cacheáveis.
function publicClient(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY precisam estar definidas.",
    );
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function check<T>(res: { data: T | null; error: { message: string } | null }, what: string): T | null {
  if (res.error) throw new Error(`Erro ao buscar ${what}: ${res.error.message}`);
  return res.data;
}

const PAGE_SIZE = 1000; // limite padrão da Data API do Supabase

type Page<T> = { data: T[] | null; error: { message: string } | null };

/** Busca todas as linhas paginando com range até uma página vir incompleta. Exportada só para teste. */
export async function fetchAllPages<T>(
  fetchPage: (from: number, to: number) => PromiseLike<Page<T>>,
  what: string,
): Promise<T[]> {
  const all: T[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await fetchPage(from, from + PAGE_SIZE - 1);
    if (error) throw new Error(`Erro ao buscar ${what}: ${error.message}`);
    const rows = data ?? [];
    all.push(...rows);
    if (rows.length < PAGE_SIZE) return all;
  }
}

export async function getAllEvents(): Promise<EventRow[]> {
  const db = publicClient();
  return fetchAllPages<EventRow>(
    (from, to) =>
      db
        .from("events")
        .select(EVENT_COLUMNS)
        .order("starts_at", { ascending: true })
        .order("id", { ascending: true })
        .range(from, to),
    "eventos",
  );
}

export async function getAllEventPhotos(): Promise<EventPhoto[]> {
  const db = publicClient();
  return fetchAllPages<EventPhoto>(
    (from, to) =>
      db
        .from("event_photos")
        .select("id, event_id, path, thumb_path, width, height, created_at")
        .order("event_id", { ascending: true })
        .order("created_at", { ascending: true })
        .order("id", { ascending: true })
        .range(from, to),
    "fotos",
  );
}

export async function getEventBySlug(slug: string): Promise<EventRow | null> {
  const res = await publicClient()
    .from("events")
    .select(EVENT_COLUMNS)
    .eq("slug", slug)
    .maybeSingle();
  return (check(res, "evento") ?? null) as EventRow | null;
}

export async function getAllPeople(): Promise<Person[]> {
  const db = publicClient();
  return fetchAllPages<Person>(
    (from, to) =>
      db
        .from("people")
        .select(PERSON_COLUMNS)
        .order("display_name", { ascending: true })
        .order("id", { ascending: true })
        .range(from, to),
    "pessoas",
  );
}

export async function getPersonBySlug(slug: string): Promise<Person | null> {
  const res = await publicClient()
    .from("people")
    .select(PERSON_COLUMNS)
    .eq("slug", slug)
    .maybeSingle();
  return (check(res, "pessoa") ?? null) as Person | null;
}

export async function getAllParticipations(): Promise<Participation[]> {
  const db = publicClient();
  return fetchAllPages<Participation>(
    (from, to) =>
      db
        .from("participations")
        .select("event_id, person_id")
        .order("event_id", { ascending: true })
        .order("person_id", { ascending: true })
        .range(from, to),
    "participações",
  );
}

/** URL pública do bucket `badges` (sem rede). */
export function badgeUrl(path: string | null): string | null {
  if (!path) return null;
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/badges/${path}`;
}
