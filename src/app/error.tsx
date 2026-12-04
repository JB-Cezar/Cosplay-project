"use client"; // Error boundaries precisam ser Client Components

import { useEffect } from "react";
import Link from "next/link";

export default function Error({
  error,
  retry,
  reset,
}: {
  error: unknown;
  retry?: () => void;
  reset?: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-2xl border border-line bg-surface px-5 py-10 text-center shadow-sm">
      <span aria-hidden="true" className="text-5xl">😵</span>
      <h1 className="text-3xl font-bold text-foreground">Algo deu errado</h1>
      <p className="text-muted">
        Não foi possível carregar esta parte do site. Verifique a internet e tente de novo.
      </p>
      <button
        type="button"
        // retry() busca os dados de novo no servidor; reset() só redesenha (fallback).
        onClick={() => (retry ? retry() : reset?.())}
        className="min-h-12 rounded-full bg-accent px-5 font-bold text-white shadow-sm hover:bg-accent-hover"
      >
        Tentar de novo
      </button>
      <Link href="/" className="inline-flex min-h-11 items-center font-semibold text-detail underline-offset-4 hover:underline">
        Voltar ao Início
      </Link>
    </div>
  );
}
