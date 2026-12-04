import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/data/auth";
import { createServerSupabase } from "@/lib/supabase/server";
import { canRecordAttendance, todayInCuiaba } from "@/lib/dates";
import { effectiveCover, photosByEvent } from "@/lib/photos";
import { PhotoUploader } from "@/components/PhotoUploader";
import { AdminPhotoGrid } from "@/components/AdminPhotoGrid";
import type { EventPhoto, EventRow } from "@/lib/types";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function EventPhotos({ params }: Pick<PageProps<"/admin/eventos/[id]/fotos">, "params">) {
  await requireAdmin();
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const supabase = await createServerSupabase();
  const { data } = await supabase.from("events").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const event = data as EventRow;
  const { data: rows, error } = await supabase
    .from("event_photos")
    .select("id, event_id, path, thumb_path, width, height, created_at")
    .eq("event_id", id)
    .order("created_at", { ascending: true })
    .order("id", { ascending: true });
  if (error) return <p role="alert" className="text-danger">Não foi possível carregar as fotos.</p>;
  const photos = (rows ?? []) as EventPhoto[];
  const byEvent = photosByEvent(photos);
  const cover = effectiveCover(event, byEvent);
  const canUpload = canRecordAttendance(event, todayInCuiaba());
  return (
    <>
      <p className="mb-1 text-lg font-bold break-words">{event.name}</p>
      <p className="mb-6 text-muted">
        {photos.length} {photos.length === 1 ? "foto" : "fotos"}
      </p>
      <div className="mb-6">
        {canUpload ? (
          <PhotoUploader eventId={event.id} />
        ) : (
          <p className="rounded-2xl border border-line bg-surface p-4">
            Fotos só podem ser enviadas a partir do dia do evento.
          </p>
        )}
      </div>
      <AdminPhotoGrid eventId={event.id} eventName={event.name} photos={photos} coverId={cover?.id ?? null} />
      <Link
        href={`/admin/eventos/${event.id}`}
        className="mt-6 inline-flex min-h-11 items-center font-semibold text-detail underline-offset-4 hover:underline"
      >
        Voltar ao evento
      </Link>
    </>
  );
}

export default function EventPhotosPage({ params }: PageProps<"/admin/eventos/[id]/fotos">) {
  return (
    <>
      <h1 className="mb-2 text-3xl font-bold text-foreground">Fotos do evento</h1>
      <Suspense fallback={<p>Carregando…</p>}>
        <EventPhotos params={params} />
      </Suspense>
    </>
  );
}
