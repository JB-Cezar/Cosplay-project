import { Suspense } from "react";
import { requireAdmin } from "@/lib/data/auth";
import { EventForm } from "@/components/EventForm";

async function NewEvent() {
  await requireAdmin();
  return <EventForm />;
}

export default function NewEventPage() {
  return (
    <>
      <h1 className="mb-6 text-3xl font-bold text-foreground">Novo evento</h1>
      <Suspense fallback={<p>Carregando…</p>}>
        <NewEvent />
      </Suspense>
    </>
  );
}
