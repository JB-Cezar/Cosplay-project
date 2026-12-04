"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import s from "./ConfirmButton.module.scss";

/** Botão de submit (destrutivo) que pede confirmação nativa antes de enviar o formulário. */
export function ConfirmButton({
  message,
  className,
  children,
}: {
  message: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Button
      type="submit"
      variant="contorno"
      className={[s.perigo, className].filter(Boolean).join(" ")}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    >
      {children}
    </Button>
  );
}
