import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/data/auth";
import { LoginForm } from "./LoginForm";
import a from "@/components/admin/admin.module.scss";

async function RedirectIfLoggedIn() {
  if (await getCurrentUser()) redirect("/admin");
  return null;
}

export default function LoginPage() {
  return (
    <>
      <h1 className={a.titulo}>Entrar</h1>
      <Suspense>
        <RedirectIfLoggedIn />
      </Suspense>
      <LoginForm />
    </>
  );
}
