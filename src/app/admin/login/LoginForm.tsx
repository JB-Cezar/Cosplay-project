"use client";

import { useActionState } from "react";
import { signIn, type LoginState } from "@/lib/data/actions";
import a from "@/components/admin/admin.module.scss";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(
    signIn,
    {},
  );
  return (
    <form action={action} className={a.pilha}>
      <label className={a.rotulo}>
        E-mail
        <input
          name="email"
          type="email"
          autoComplete="email"
          required
          className={a.campo}
        />
      </label>
      <label className={a.rotulo}>
        Senha
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={a.campo}
        />
      </label>
      {state.error && (
        <p role="alert" className={a.erro}>
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className={a.botaoRoxo}
      >
        {pending ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
