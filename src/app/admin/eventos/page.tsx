import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/data/auth";
import { createServerSupabase } from "@/lib/supabase/server";
import { formatEventDate } from "@/lib/dates";
import type { EventRow } from "@/lib/types";

async function EventsList() {
  await requireAdmin();
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .order("starts_at", { ascending: false });
  if (error) return <p role="alert" className="text-danger">Não foi possível carregar os eventos.</p>;
  const events = (data ?? []) as EventRow[];
  if (events.length === 0) return <p>Nenhum evento cadastrado.</p>;
  return (
    <ul className="flex flex-col gap-3">
      {events.map((e) => (
        <li key={e.id} className="flex flex-col rounded-2xl border border-line bg-surface p-4 shadow-sm">
          <Link href={`/admin/eventos/${e.id}`} className="flex flex-col hover:text-detail">
            <span className="font-bold break-words">{e.name}</span>
            <span className="text-sm text-muted">
              {formatEventDate(e.starts_at)} · {e.venue_name}
            </span>
            <span className="mt-1 text-sm font-semibold text-detail underline underline-offset-4">Editar</span>
          </Link>
          <Link
            href={`/admin/eventos/${e.id}/fotos`}
            className="mt-1 inline-flex min-h-11 items-center text-sm font-semibold text-detail underline underline-offset-4"
          >
            Fotos
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function AdminEventsPage() {
  return (
    <>
      <h1 className="mb-4 text-3xl font-bold text-foreground">Eventos</h1>
      <Link
        href="/admin/eventos/novo"
        className="mb-6 flex items-center justify-center min-h-12 rounded-full bg-accent px-5 py-3 font-bold text-white shadow-sm hover:bg-accent-hover disabled:opacity-60"
      >
        + Novo evento
      </Link>
      <Suspense fallback={<p>Carregando…</p>}>
        <EventsList />
      </Suspense>
      <Link href="/admin" className="mt-6 inline-flex min-h-11 items-center font-semibold text-detail underline-offset-4 hover:underline">
        Voltar ao painel
      </Link>
    </>
  );
}
