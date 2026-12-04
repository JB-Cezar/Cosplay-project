import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { matchSlugRoute, type SlugRoute } from "@/lib/slugRoute";

/**
 * Com Cache Components a página começa a ser enviada (status 200) antes de notFound() rodar.
 * Para que um slug inexistente responda 404 de verdade, conferimos aqui se ele existe, com uma
 * consulta anônima e leve (sem sessão, sem cookies). Só em requisições de documento: navegações
 * internas (RSC/prefetch) seguem direto e a página mostra o not-found normalmente.
 * Se a consulta falhar, deixa passar (a página trata).
 */
async function slugExists({ table, slug }: SlugRoute): Promise<boolean> {
  const url = new URL(`/rest/v1/${table}`, process.env.NEXT_PUBLIC_SUPABASE_URL!);
  url.searchParams.set("select", "id");
  url.searchParams.set("slug", `eq.${slug}`);
  url.searchParams.set("limit", "1");
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  try {
    const res = await fetch(url, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      cache: "no-store",
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return true;
    const rows: unknown = await res.json();
    return !Array.isArray(rows) || rows.length > 0;
  } catch {
    return true;
  }
}

function notFoundResponse(request: NextRequest) {
  // Caminho sem rota: o Next renderiza src/app/not-found.tsx com status 404.
  return NextResponse.rewrite(new URL("/_nao-encontrado", request.url), { status: 404 });
}

/**
 * /admin: renova a sessão do Supabase e protege /admin/* (exceto /admin/login).
 * /eventos/:slug e /pessoas/:slug: só a checagem de existência acima (nada de getUser nem cookies).
 */
export async function proxy(request: NextRequest) {
  const slugRoute = matchSlugRoute(request.nextUrl.pathname);
  if (slugRoute) {
    if (request.headers.has("rsc")) return NextResponse.next();
    if (!slugRoute.valid || !(await slugExists(slugRoute))) return notFoundResponse(request);
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });
  // Cabeçalhos anti-cache que o Supabase pede junto com os cookies de sessão.
  let sessionHeaders: Record<string, string> = {};

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
          sessionHeaders = headers ?? {};
          Object.entries(sessionHeaders).forEach(([key, value]) =>
            response.headers.set(key, value),
          );
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;
  const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/");
  const isLogin = pathname === "/admin/login";
  if (isAdmin && !isLogin && !user) {
    const redirect = NextResponse.redirect(new URL("/admin/login", request.url));
    response.cookies.getAll().forEach((c) => redirect.cookies.set(c));
    Object.entries(sessionHeaders).forEach(([key, value]) =>
      redirect.headers.set(key, value),
    );
    return redirect;
  }

  return response;
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/eventos/:slug", "/pessoas/:slug"],
};
