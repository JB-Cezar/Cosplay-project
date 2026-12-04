import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/data/auth";
import { createServerSupabase } from "@/lib/supabase/server";
import { canRecordAttendance, formatEventDate, todayInCuiaba } from "@/lib/dates";
import type { EventRow } from "@/lib/types";
import a from "@/components/admin/admin.module.scss";

function EventLinks({ events }: { events: EventRow[] }) {
  return (
    <ul className={a.pilha}>
      {events.map((e) => (
        <li key={e.id}>
          <Link href={`/admin/presenca/${e.id}`} className={`${a.cartao} ${a.cartaoLink}`}>
            <span className={a.forte}>{e.name}</span>
            <span className={a.suave}>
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
  if (error) return <p role="alert" className={a.erro}>Não foi possível carregar os eventos.</p>;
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
      <h1 className={a.titulo}>Presença</h1>
      <p className={a.suave}>Escolha o evento.</p>
      <Suspense fallback={<p>Carregando…</p>}>
        <Events />
      </Suspense>
      <Link href="/admin" className={a.voltar}>
        Voltar ao painel
      </Link>
    </>
  );
}
