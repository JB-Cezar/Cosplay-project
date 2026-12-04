import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/data/auth";
import { deleteEvent } from "@/lib/data/actions";
import { badgeUrl } from "@/lib/data/queries";
import { createServerSupabase } from "@/lib/supabase/server";
import { ConfirmButton } from "@/components/ConfirmButton";
import { EventForm } from "@/components/EventForm";
import type { EventRow } from "@/lib/types";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function EditEvent({
  params,
  searchParams,
}: Pick<PageProps<"/admin/eventos/[id]">, "params" | "searchParams">) {
  await requireAdmin();
  const { id } = await params;
  const { aviso } = await searchParams;
  if (!UUID.test(id)) notFound();
  const supabase = await createServerSupabase();
  const { data } = await supabase.from("events").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const event = data as EventRow;
  return (
    <>
      {aviso === "imagem" && (
        <p role="status" className="mb-6 rounded-2xl border-2 border-gold-ink bg-gold-soft p-4 font-semibold">
          O evento foi salvo, mas sem a imagem do botton. Escolha a imagem de novo abaixo e toque em Salvar.
        </p>
      )}
      <Link
        href={`/admin/eventos/${event.id}/fotos`}
        className="mb-6 flex min-h-12 items-center justify-center rounded-full border-2 border-detail px-5 py-3 font-semibold text-detail"
      >
        Fotos do evento
      </Link>
      <EventForm event={event} badgeSrc={badgeUrl(event.badge_image)} />
      <form action={deleteEvent.bind(null, event.id)} className="mt-8">
        <ConfirmButton
          message="Excluir este evento? As presenças dele também serão apagadas."
          className="min-h-12 w-full rounded-full border-2 border-danger bg-surface px-5 py-3 font-semibold text-danger hover:bg-danger/5"
        >
          Excluir evento
        </ConfirmButton>
      </form>
    </>
  );
}

export default function EditEventPage({ params, searchParams }: PageProps<"/admin/eventos/[id]">) {
  return (
    <>
      <h1 className="mb-6 text-3xl font-bold text-foreground">Editar evento</h1>
      <Suspense fallback={<p>Carregando…</p>}>
        <EditEvent params={params} searchParams={searchParams} />
      </Suspense>
    </>
  );
}
