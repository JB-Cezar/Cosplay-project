import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/data/auth";
import { signOut } from "@/lib/data/actions";

const shortcuts = [
  { href: "/admin/presenca", label: "Registrar presença" },
  { href: "/admin/eventos", label: "Eventos" },
  { href: "/admin/pessoas", label: "Pessoas" },
];

async function Panel() {
  await requireAdmin();
  return (
    <>
      <nav className="flex flex-col gap-4">
        {shortcuts.map((s) => (
          <Link
            key={s.href}
            href={s.href}
            className="rounded-2xl border border-line bg-surface px-4 py-6 shadow-sm hover:border-accent text-center text-lg font-bold text-foreground"
          >
            {s.label}
          </Link>
        ))}
      </nav>
      <form action={signOut} className="mt-8">
        <button type="submit" className="w-full min-h-12 rounded-full border border-line-strong bg-surface px-5 py-3 font-semibold text-foreground hover:bg-accent-soft">
          Sair
        </button>
      </form>
    </>
  );
}

export default function AdminPage() {
  return (
    <>
      <h1 className="mb-6 text-3xl font-bold text-foreground">Painel</h1>
      <Suspense fallback={<p>Carregando…</p>}>
        <Panel />
      </Suspense>
    </>
  );
}
