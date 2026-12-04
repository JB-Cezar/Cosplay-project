import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/data/auth";
import { signOut } from "@/lib/data/actions";
import a from "@/components/admin/admin.module.scss";

const shortcuts = [
  { href: "/admin/presenca", label: "Registrar presença" },
  { href: "/admin/eventos", label: "Eventos" },
  { href: "/admin/pessoas", label: "Pessoas" },
];

async function Panel() {
  await requireAdmin();
  return (
    <>
      <nav className={a.pilha}>
        {shortcuts.map((s) => (
          <Link
            key={s.href}
            href={s.href}
            className={a.atalho}
          >
            {s.label}
          </Link>
        ))}
      </nav>
      <form action={signOut} className={a.espacoAcima}>
        <button type="submit" className={`${a.botaoContorno} ${a.larguraTotal}`}>
          Sair
        </button>
      </form>
    </>
  );
}

export default function AdminPage() {
  return (
    <>
      <h1 className={a.titulo}>Painel</h1>
      <Suspense fallback={<p>Carregando…</p>}>
        <Panel />
      </Suspense>
    </>
  );
}
