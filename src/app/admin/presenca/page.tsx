import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/data/auth";
import { createServerSupabase } from "@/lib/supabase/server";
import { canRecordAttendance, formatEventDate, todayInCuiaba } from "@/lib/dates";
import type { EventRow } from "@/lib/types";

function EventLinks({ events }: { events: EventRow[] }) {
  return (
    <ul className="flex flex-col gap-3">
      {events.map((e) => (
        <li key={e.id}>
          <Link href={`/admin/presenca/${e.id}`} className="flex min-h-12 flex-col rounded-2xl border border-line bg-surface p-4 shadow-sm hover:border-accent">
            <span className="font-bold break-words">{e.name}</span>
            <span className="text-sm text-muted">
              {formatEventDate(e.starts_at)} · {e.venue_name}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

async function Events() {
  await requireAdmin();
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .order("starts_at", { ascending: false });
  if (error) return <p role="alert" className="text-danger">Não foi possível carregar os eventos.</p>;
  const events = (data ?? []) as EventRow[];
  if (events.length === 0) return <p>Nenhum evento cadastrado.</p>;
  // Só eventos de hoje ou passados: presença de evento futuro contaria no placar antes da hora.
  const today = todayInCuiaba();
  const past = events.filter((e) => canRecordAttendance(e, today));
  return past.length > 0 ? <EventLinks events={past} /> : <p>Nenhum evento realizado ainda.</p>;
}

export default function AdminAttendancePage() {
  return (
    <>
      <h1 className="mb-1 text-3xl font-bold text-foreground">Presença</h1>
      <p className="mb-4 text-muted">Escolha o evento.</p>
      <Suspense fallback={<p>Carregando…</p>}>
        <Events />
      </Suspense>
      <Link href="/admin" className="mt-6 inline-flex min-h-11 items-center font-semibold text-detail underline-offset-4 hover:underline">
        Voltar ao painel
      </Link>
    </>
  );
}
