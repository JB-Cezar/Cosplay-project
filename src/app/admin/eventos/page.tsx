import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/data/auth";
import { createServerSupabase } from "@/lib/supabase/server";
import { formatEventDate } from "@/lib/dates";
import type { EventRow } from "@/lib/types";
import a from "@/components/admin/admin.module.scss";

async function EventsList() {
  await requireAdmin();
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .order("starts_at", { ascending: false });
  if (error) return <p role="alert" className={a.erro}>Não foi possível carregar os eventos.</p>;
  const events = (data ?? []) as EventRow[];
  if (events.length === 0) return <p>Nenhum evento cadastrado.</p>;
  return (
    <ul className={a.pilha}>
      {events.map((e) => (
        <li key={e.id} className={a.cartao}>
          <Link href={`/admin/eventos/${e.id}`} className={a.cartaoLink}>
            <span className={a.forte}>{e.name}</span>
            <span className={a.suave}>
              {formatEventDate(e.starts_at)} · {e.venue_name}
            </span>
            <span className={a.linkTexto}>Editar</span>
          </Link>
          <Link
            href={`/admin/eventos/${e.id}/fotos`}
            className={a.linkTexto}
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
      <h1 className={a.titulo}>Eventos</h1>
      <Link
        href="/admin/eventos/novo"
        className={`${a.botaoRoxo} ${a.larguraTotal} ${a.espacoAbaixo}`}
      >
        + Novo evento
      </Link>
      <Suspense fallback={<p>Carregando…</p>}>
        <EventsList />
      </Suspense>
      <Link href="/admin" className={a.voltar}>
        Voltar ao painel
      </Link>
    </>
  );
}
