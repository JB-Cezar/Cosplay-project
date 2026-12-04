import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/data/auth";
import { createServerSupabase } from "@/lib/supabase/server";
import { PeopleManager } from "@/components/PeopleManager";
import type { Person } from "@/lib/types";
import a from "@/components/admin/admin.module.scss";

async function People() {
  await requireAdmin();
  const supabase = await createServerSupabase();
  const { data, error } = await supabase.from("people").select("id, slug, display_name");
  if (error) return <p role="alert" className={a.erro}>Não foi possível carregar as pessoas.</p>;
  const people = ((data ?? []) as Person[]).sort((a, b) =>
    a.display_name.localeCompare(b.display_name, "pt-BR"),
  );
  return <PeopleManager people={people} />;
}

export default function AdminPeoplePage() {
  return (
    <>
      <h1 className={a.titulo}>Pessoas</h1>
      <Suspense fallback={<p>Carregando…</p>}>
        <People />
      </Suspense>
      <Link href="/admin" className={a.voltar}>
        Voltar ao painel
      </Link>
    </>
  );
}
