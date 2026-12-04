import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/data/auth";
import { createServerSupabase } from "@/lib/supabase/server";
import { PeopleManager } from "@/components/PeopleManager";
import type { Person } from "@/lib/types";

async function People() {
  await requireAdmin();
  const supabase = await createServerSupabase();
  const { data, error } = await supabase.from("people").select("id, slug, display_name");
  if (error) return <p role="alert" className="text-danger">Não foi possível carregar as pessoas.</p>;
  const people = ((data ?? []) as Person[]).sort((a, b) =>
    a.display_name.localeCompare(b.display_name, "pt-BR"),
  );
  return <PeopleManager people={people} />;
}

export default function AdminPeoplePage() {
  return (
    <>
      <h1 className="mb-4 text-3xl font-bold text-foreground">Pessoas</h1>
      <Suspense fallback={<p>Carregando…</p>}>
        <People />
      </Suspense>
      <Link href="/admin" className="mt-6 inline-flex min-h-11 items-center font-semibold text-detail underline-offset-4 hover:underline">
        Voltar ao painel
      </Link>
    </>
  );
}
