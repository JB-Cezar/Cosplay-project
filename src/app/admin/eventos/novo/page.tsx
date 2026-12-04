import { Suspense } from "react";
import { requireAdmin } from "@/lib/data/auth";
import { EventForm } from "@/components/EventForm";
import a from "@/components/admin/admin.module.scss";

async function NewEvent() {
  await requireAdmin();
  return <EventForm />;
}

export default function NewEventPage() {
  return (
    <>
      <h1 className={a.titulo}>Novo evento</h1>
      <Suspense fallback={<p>Carregando…</p>}>
        <NewEvent />
      </Suspense>
    </>
  );
}
