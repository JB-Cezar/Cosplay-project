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
import a from "@/components/admin/admin.module.scss";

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
        <p role="status" className={a.aviso}>
          O evento foi salvo, mas sem a imagem (botton ou capa). Escolha a imagem de novo abaixo e toque em Salvar.
        </p>
      )}
      <Link
        href={`/admin/eventos/${event.id}/fotos`}
        className={`${a.botaoContorno} ${a.larguraTotal} ${a.espacoAbaixo}`}
      >
        Fotos do evento
      </Link>
      <EventForm event={event} badgeSrc={badgeUrl(event.badge_image)} coverSrc={badgeUrl(event.cover_image)} />
      <form action={deleteEvent.bind(null, event.id)} className={a.espacoAcima}>
        <ConfirmButton
          message="Excluir este evento? As presenças dele também serão apagadas."
          className={a.larguraTotal}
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
      <h1 className={a.titulo}>Editar evento</h1>
      <Suspense fallback={<p>Carregando…</p>}>
        <EditEvent params={params} searchParams={searchParams} />
      </Suspense>
    </>
  );
}
