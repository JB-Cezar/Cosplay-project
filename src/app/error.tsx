"use client"; // Error boundaries precisam ser Client Components

import { useEffect } from "react";
import { Button } from "@/components/ui/Button";
import s from "./pagina.module.scss";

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
    <div className={s.aviso}>
      <span aria-hidden="true" className={s.avisoIcone}>😵</span>
      <h1 className={s.avisoTitulo}>Algo deu errado</h1>
      <p>Não foi possível carregar esta parte do site. Verifique a internet e tente de novo.</p>
      <div className={s.acoes}>
        {/* retry() busca os dados de novo no servidor; reset() só redesenha (fallback). */}
        <Button variant="rosa" onClick={() => (retry ? retry() : reset?.())}>
          Tentar de novo
        </Button>
        <Button variant="roxo" href="/">
          Voltar ao início
        </Button>
      </div>
    </div>
  );
}
