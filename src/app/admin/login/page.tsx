import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/data/auth";
import { LoginForm } from "./LoginForm";

async function RedirectIfLoggedIn() {
  if (await getCurrentUser()) redirect("/admin");
  return null;
}

export default function LoginPage() {
  return (
    <>
      <h1 className="mb-6 text-3xl font-bold text-foreground">Entrar</h1>
      <Suspense>
        <RedirectIfLoggedIn />
      </Suspense>
      <LoginForm />
    </>
  );
}
