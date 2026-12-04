import type { User } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase/server";

/** Usuário logado ou null. Valida o token com o Supabase (getUser). */
export async function getCurrentUser(): Promise<User | null> {
  const supabase = await createServerSupabase();
  const { data } = await supabase.auth.getUser();
  return data.user ?? null;
}

/** Garante sessão de organizador; senão vai para o login. Chamar primeiro em toda Server Action. */
export async function requireAdmin(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");
  return user;
}
