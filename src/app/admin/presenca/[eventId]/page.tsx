import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/data/auth";
import { createServerSupabase } from "@/lib/supabase/server";
import { canRecordAttendance, formatEventDate, todayInCuiaba } from "@/lib/dates";
import { AttendanceForm } from "@/components/AttendanceForm";
import type { EventRow, Person } from "@/lib/types";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function Attendance({ params }: { params: Promise<{ eventId: string }> }) {
  await requireAdmin();
  const { eventId } = await params;
  if (!UUID.test(eventId)) notFound();
  const supabase = await createServerSupabase();
  const [eventRes, peopleRes, partRes] = await Promise.all([
    supabase.from("events").select("*").eq("id", eventId).maybeSingle(),
    supabase.from("people").select("id, slug, display_name"),
    supabase.from("participations").select("person_id").eq("event_id", eventId),
  ]);
  if (!eventRes.data && !eventRes.error) notFound();
  if (eventRes.error || peopleRes.error || partRes.error || !eventRes.data) {
    return <p role="alert" className="text-danger">Não foi possível carregar os dados.</p>;
  }
  const event = eventRes.data as EventRow;
  if (!canRecordAttendance(event, todayInCuiaba())) {
    return (
      <p role="alert" className="text-danger">
        {event.name} · {formatEventDate(event.starts_at)}: só dá para registrar presença em eventos de hoje ou que já aconteceram.
      </p>
    );
  }
  return (
    <>
      <p className="mb-4 text-muted">
        {event.name} · {formatEventDate(event.starts_at)}
      </p>
      <AttendanceForm
        eventId={event.id}
        people={(peopleRes.data ?? []) as Person[]}
        initialIds={(partRes.data ?? []).map((r: { person_id: string }) => r.person_id)}
      />
    </>
  );
}

export default function AttendanceEventPage({ params }: PageProps<"/admin/presenca/[eventId]">) {
  return (
    <>
      <h1 className="mb-1 text-3xl font-bold text-foreground">Registrar presença</h1>
      <Suspense fallback={<p>Carregando…</p>}>
        <Attendance params={params} />
      </Suspense>
      <Link href="/admin/presenca" className="mt-6 inline-flex min-h-11 items-center font-semibold text-detail underline-offset-4 hover:underline">
        Escolher outro evento
      </Link>
    </>
  );
}
