import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-2xl border border-line bg-surface px-5 py-10 text-center shadow-sm">
      <span aria-hidden="true" className="text-5xl">🌸</span>
      <h1 className="text-3xl font-bold text-foreground">Página não encontrada</h1>
      <p className="text-muted">
        Não encontramos o que você procurou. O link pode estar errado ou a página foi removida.
      </p>
      <Link
        href="/"
        className="inline-flex min-h-12 items-center rounded-full bg-accent px-5 font-bold text-white shadow-sm hover:bg-accent-hover"
      >
        Voltar ao Início
      </Link>
    </div>
  );
}
