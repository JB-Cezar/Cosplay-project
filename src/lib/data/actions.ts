"use server";

import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { diffAttendance } from "@/lib/attendance";
import { canRecordAttendance, todayInCuiaba } from "@/lib/dates";
import { validatePhotoBatch, type PhotoInput } from "@/lib/photos";
import { findSimilar, validateDisplayName } from "@/lib/names";
import type { Person } from "@/lib/types";
import { requireAdmin } from "@/lib/data/auth";
import { parseEventForm } from "@/lib/eventForm";
import { eventSlugBase, slugify, uniqueSlug } from "@/lib/slug";
import { createServerSupabase } from "@/lib/supabase/server";

export type LoginState = { error?: string };

export async function signIn(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "E-mail ou senha incorretos" };

  const supabase = await createServerSupabase();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: "E-mail ou senha incorretos" };

  redirect("/admin");
}

export async function signOut(): Promise<void> {
  const supabase = await createServerSupabase();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

// ---------- Eventos (admin) ----------

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const IMAGE_EXT: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
};

function refreshPublic() {
  updateTag("public-data");
  revalidatePath("/", "layout");
}

export async function saveEvent(formData: FormData): Promise<{ error?: string }> {
  await requireAdmin();

  const parsed = parseEventForm(formData);
  if ("error" in parsed) return { error: parsed.error };
  const { data } = parsed;

  const idRaw = formData.get("id");
  const id = typeof idRaw === "string" && idRaw ? idRaw : null;

  const file = formData.get("badge");
  const image = file instanceof File && file.size > 0 ? file : null;
  let ext = "";
  if (image) {
    if (!image.type.startsWith("image/")) return { error: "O arquivo deve ser uma imagem" };
    if (image.size > MAX_IMAGE_BYTES) return { error: "A imagem deve ter no máximo 2 MB" };
    ext = IMAGE_EXT[image.type];
    if (!ext) return { error: "Formato de imagem não suportado (use PNG, JPG, WebP ou GIF)" };
  }

  const supabase = await createServerSupabase();

  let eventId: string;
  let oldImage: string | null = null;

  if (id) {
    const { data: existing, error } = await supabase
      .from("events")
      .select("id, badge_image")
      .eq("id", id)
      .maybeSingle();
    if (error) return { error: "Não foi possível salvar o evento. Tente novamente." };
    if (!existing) return { error: "Evento não encontrado" };
    eventId = existing.id;
    oldImage = existing.badge_image;
  } else {
    const { data: rows, error } = await supabase.from("events").select("slug");
    if (error) return { error: "Não foi possível salvar o evento. Tente novamente." };
    const taken = new Set((rows ?? []).map((r: { slug: string }) => r.slug));
    const base = slugify(data.name)
      ? eventSlugBase(data.name, data.starts_at)
      : eventSlugBase("evento", data.starts_at);
    const slug = uniqueSlug(base, taken);
    const { data: created, error: insertError } = await supabase
      .from("events")
      .insert({ ...data, slug })
      .select("id")
      .single();
    if (insertError || !created) return { error: "Não foi possível salvar o evento. Tente novamente." };
    eventId = created.id;
  }

  // Criação: a linha já existe. Se a imagem falhar daqui em diante, não devolvemos erro
  // (reenviar o formulário criaria um evento duplicado): vamos para a edição com um aviso.
  const savedWithoutImage = `/admin/eventos/${eventId}?aviso=imagem`;

  const update: Record<string, unknown> = id ? { ...data } : {};
  let newPath: string | null = null;
  if (image) {
    newPath = `${eventId}-${Date.now()}.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from("badges")
      .upload(newPath, image, { contentType: image.type });
    if (uploadError) {
      console.error("saveEvent: upload failed", uploadError);
      if (!id) {
        refreshPublic();
        redirect(savedWithoutImage);
      }
      return { error: "Não foi possível enviar a imagem. Os outros dados não foram salvos." };
    }
    update.badge_image = newPath;
  }

  if (Object.keys(update).length > 0) {
    const { error: updateError } = await supabase.from("events").update(update).eq("id", eventId);
    if (updateError) {
      console.error("saveEvent: update failed", updateError);
      if (newPath) await supabase.storage.from("badges").remove([newPath]);
      if (!id) {
        refreshPublic();
        redirect(savedWithoutImage);
      }
      return { error: "Não foi possível salvar o evento. Tente novamente." };
    }
  }

  if (newPath && oldImage) {
    const { error: removeError } = await supabase.storage.from("badges").remove([oldImage]);
    if (removeError) console.error("saveEvent: could not remove old badge", removeError);
  }

  refreshPublic();
  redirect("/admin/eventos");
}

export async function deleteEvent(id: string): Promise<void> {
  await requireAdmin();
  if (typeof id !== "string" || !UUID.test(id)) return;
  const supabase = await createServerSupabase();

  const { data: existing } = await supabase
    .from("events")
    .select("badge_image")
    .eq("id", id)
    .maybeSingle();

  const { data: photoRows, error: photoReadError } = await supabase
    .from("event_photos")
    .select("path, thumb_path")
    .eq("event_id", id);
  if (photoReadError) {
    // Sem a lista, os arquivos ficariam órfãos e públicos para sempre: não exclui.
    console.error("deleteEvent: could not read photos", photoReadError);
    throw new Error("Não foi possível excluir o evento");
  }

  const { error } = await supabase.from("events").delete().eq("id", id);
  if (error) {
    console.error("deleteEvent failed", error);
    throw new Error("Não foi possível excluir o evento");
  }

  if (existing?.badge_image) {
    const { error: removeError } = await supabase.storage
      .from("badges")
      .remove([existing.badge_image]);
    if (removeError) console.error("deleteEvent: could not remove badge", removeError);
  }

  const photoPaths = (photoRows ?? []).flatMap((r: { path: string; thumb_path: string }) => [
    r.path,
    r.thumb_path,
  ]);
  if (photoPaths.length > 0) {
    const { error: photoRemoveError } = await supabase.storage.from("photos").remove(photoPaths);
    if (photoRemoveError) console.error("deleteEvent: could not remove photos", photoRemoveError);
  }

  refreshPublic();
  redirect("/admin/eventos");
}

// ---------- Pessoas e presenças (admin) ----------

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DUPLICATE_NAME = "Já existe uma pessoa com esse nome.";

export async function createPerson(
  displayName: string,
  force?: boolean,
): Promise<{ person?: Person; similar?: Person[]; error?: string }> {
  await requireAdmin();
  const parsed = validateDisplayName(String(displayName ?? ""));
  if ("error" in parsed) return { error: parsed.error };
  const { name } = parsed;

  const supabase = await createServerSupabase();
  const { data, error } = await supabase.from("people").select("id, slug, display_name");
  if (error) return { error: "Não foi possível criar a pessoa. Tente novamente." };
  const all = (data ?? []) as Person[];

  if (!force) {
    const similar = findSimilar(name, all);
    if (similar.length > 0) return { similar };
  }

  const taken = new Set(all.map((p) => p.slug));
  const slug = uniqueSlug(slugify(name) || "pessoa", taken);
  const { data: created, error: insertError } = await supabase
    .from("people")
    .insert({ display_name: name, slug })
    .select("id, slug, display_name")
    .single();
  if (insertError || !created) {
    if (insertError?.code === "23505") return { error: DUPLICATE_NAME };
    console.error("createPerson failed", insertError);
    return { error: "Não foi possível criar a pessoa. Tente novamente." };
  }
  // Pessoa nova ainda não tem bottons: nada público mudou.
  return { person: created as Person };
}

export async function renamePerson(id: string, displayName: string): Promise<{ error?: string }> {
  await requireAdmin();
  if (!UUID.test(id)) return { error: "Pessoa não encontrada." };
  const parsed = validateDisplayName(String(displayName ?? ""));
  if ("error" in parsed) return { error: parsed.error };

  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("people")
    .update({ display_name: parsed.name })
    .eq("id", id)
    .select("id");
  if (error) {
    if (error.code === "23505") return { error: DUPLICATE_NAME };
    console.error("renamePerson failed", error);
    return { error: "Não foi possível renomear. Tente novamente." };
  }
  if (!data || data.length === 0) return { error: "Pessoa não encontrada." };
  refreshPublic();
  return {};
}

export async function deletePerson(id: string): Promise<void> {
  await requireAdmin();
  if (!UUID.test(id)) return;
  const supabase = await createServerSupabase();
  const { error } = await supabase.from("people").delete().eq("id", id);
  if (error) {
    console.error("deletePerson failed", error);
    throw new Error("Não foi possível excluir a pessoa");
  }
  refreshPublic();
}

export async function saveAttendance(
  eventId: string,
  personIds: string[],
): Promise<{ error?: string }> {
  await requireAdmin();
  const FAIL = "Não foi possível salvar as presenças. Tente novamente.";
  if (typeof eventId !== "string" || !UUID.test(eventId)) return { error: "Evento não encontrado." };
  if (!Array.isArray(personIds) || !personIds.every((p) => typeof p === "string" && UUID.test(p))) {
    return { error: FAIL };
  }
  const next = [...new Set(personIds)];

  const supabase = await createServerSupabase();
  const { data: event, error: eventError } = await supabase
    .from("events")
    .select("id, starts_at")
    .eq("id", eventId)
    .maybeSingle();
  if (eventError) return { error: FAIL };
  if (!event) return { error: "Evento não encontrado." };
  if (!canRecordAttendance(event, todayInCuiaba())) {
    return { error: "Só dá para registrar presença em eventos de hoje ou que já aconteceram." };
  }

  const { data: rows, error: readError } = await supabase
    .from("participations")
    .select("person_id")
    .eq("event_id", eventId);
  if (readError) return { error: FAIL };
  const current = (rows ?? []).map((r: { person_id: string }) => r.person_id);

  const { toAdd, toRemove } = diffAttendance(current, next);
  if (toAdd.length === 0 && toRemove.length === 0) return {};

  // Primeiro insere (idempotente), depois remove: uma falha no meio nunca apaga presenças
  // que deveriam continuar marcadas.
  if (toAdd.length > 0) {
    const { error } = await supabase
      .from("participations")
      .upsert(
        toAdd.map((person_id) => ({ event_id: eventId, person_id })),
        { onConflict: "event_id,person_id", ignoreDuplicates: true },
      );
    if (error) {
      console.error("saveAttendance upsert failed", error);
      if (error.code === "23503") {
        return { error: "Uma pessoa marcada foi excluída. Recarregue a página." };
      }
      return { error: FAIL };
    }
  }
  if (toRemove.length > 0) {
    const { error } = await supabase
      .from("participations")
      .delete()
      .eq("event_id", eventId)
      .in("person_id", toRemove);
    if (error) {
      console.error("saveAttendance delete failed", error);
      if (toAdd.length > 0) refreshPublic();
      return { error: FAIL };
    }
  }
  refreshPublic();
  return {};
}

// ---------- Fotos dos eventos (admin) ----------

export async function addEventPhotos(
  eventId: string,
  photos: PhotoInput[],
): Promise<{ error?: string; added?: number }> {
  await requireAdmin();
  const FAIL = "Não foi possível salvar as fotos. Tente novamente.";
  if (typeof eventId !== "string" || !UUID.test(eventId)) return { error: "Evento não encontrado." };

  const supabase = await createServerSupabase();
  const { data: event, error: eventError } = await supabase
    .from("events")
    .select("id, starts_at")
    .eq("id", eventId)
    .maybeSingle();
  if (eventError) return { error: FAIL };
  if (!event) return { error: "Evento não encontrado." };
  if (!canRecordAttendance(event, todayInCuiaba())) {
    return { error: "Só dá para enviar fotos de eventos de hoje ou que já aconteceram." };
  }

  const invalid = validatePhotoBatch(photos, eventId);
  if (invalid) return { error: invalid };

  // Idempotente: se o cliente repetir o envio (resposta perdida na rede), os
  // caminhos já gravados são ignorados pelo índice único em event_photos(path).
  const { data, error } = await supabase
    .from("event_photos")
    .upsert(
      photos.map((p) => ({
        event_id: eventId,
        path: p.path,
        thumb_path: p.thumbPath,
        width: p.width,
        height: p.height,
      })),
      { onConflict: "path", ignoreDuplicates: true },
    )
    .select("id");
  if (error) {
    console.error("addEventPhotos failed", error);
    return { error: FAIL };
  }
  refreshPublic();
  // Só as linhas realmente novas (as repetidas não voltam com ignoreDuplicates).
  return { added: data?.length ?? 0 };
}

export async function setEventCover(
  eventId: string,
  photoId: string,
): Promise<{ error?: string }> {
  await requireAdmin();
  const FAIL = "Não foi possível definir a capa. Tente novamente.";
  if (typeof eventId !== "string" || !UUID.test(eventId)) return { error: "Evento não encontrado." };
  if (typeof photoId !== "string" || !UUID.test(photoId)) return { error: "Foto não encontrada." };

  const supabase = await createServerSupabase();
  const { data: photo, error: photoError } = await supabase
    .from("event_photos")
    .select("id")
    .eq("id", photoId)
    .eq("event_id", eventId)
    .maybeSingle();
  if (photoError) return { error: FAIL };
  if (!photo) return { error: "Foto não encontrada." };

  const { data, error } = await supabase
    .from("events")
    .update({ cover_photo_id: photoId })
    .eq("id", eventId)
    .select("id");
  if (error) {
    console.error("setEventCover failed", error);
    return { error: FAIL };
  }
  if (!data || data.length === 0) return { error: "Evento não encontrado." };
  refreshPublic();
  return {};
}

export async function deleteEventPhoto(photoId: string): Promise<{ error?: string }> {
  await requireAdmin();
  const FAIL = "Não foi possível excluir a foto. Tente novamente.";
  if (typeof photoId !== "string" || !UUID.test(photoId)) return { error: "Foto não encontrada." };

  const supabase = await createServerSupabase();
  const { data: photo, error: readError } = await supabase
    .from("event_photos")
    .select("path, thumb_path")
    .eq("id", photoId)
    .maybeSingle();
  if (readError) return { error: FAIL };
  if (!photo) return { error: "Foto não encontrada." };

  // Arquivos primeiro: se falhar, a linha fica e a organizadora vê a foto para
  // tentar de novo (remover arquivos que já não existem não é erro).
  const { error: removeError } = await supabase.storage
    .from("photos")
    .remove([photo.path, photo.thumb_path]);
  if (removeError) {
    console.error("deleteEventPhoto: could not remove files", removeError);
    return { error: FAIL };
  }

  // A capa (events.cover_photo_id) é limpa pela FK "on delete set null".
  const { error } = await supabase.from("event_photos").delete().eq("id", photoId);
  if (error) {
    console.error("deleteEventPhoto failed", error);
    refreshPublic();
    return { error: FAIL };
  }

  refreshPublic();
  return {};
}
