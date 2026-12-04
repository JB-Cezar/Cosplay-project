import type { Metadata } from "next";
import Link from "next/link";
import { Nunito, Russo_One } from "next/font/google";
import "./globals.css";
import "@/styles/globals.scss";

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin", "latin-ext"],
});

const russo = Russo_One({
  variable: "--font-russo",
  weight: "400",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  title: "Desfiles Cosplay Cuiabá",
  description: "Desfiles cosplay em Cuiabá: eventos e placar.",
};

const nav = [
  { href: "/", label: "Início" },
  { href: "/eventos", label: "Eventos" },
  { href: "/placar", label: "Placar" },
] as const;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${nunito.variable} ${russo.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">
        <header className="bg-linear-to-r from-accent to-detail-deep border-b-2 border-detail text-white shadow-md">
          <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-2 sm:px-6">
            <Link
              href="/"
              className="flex min-h-11 items-center gap-2 font-display text-xl font-bold tracking-tight focus-visible:outline-white"
            >
              <span aria-hidden="true">🌸</span>
              Desfiles Cosplay Cuiabá
            </Link>
            <nav aria-label="Principal" className="-mx-3 flex">
              {nav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex min-h-11 items-center rounded-full px-3 font-semibold hover:bg-white/15 focus-visible:outline-white"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </header>
        <main className="flex-1 px-4 py-8 sm:px-6">{children}</main>
        <footer className="border-t border-line bg-surface px-4 py-6 text-center text-sm text-muted sm:px-6">
          <p>
            Feito com <span role="img" aria-label="flor de cerejeira">🌸</span> pela
            comunidade cosplay de Cuiabá
          </p>
          <p className="mt-1">
            <Link
              href="/admin"
              className="inline-flex min-h-11 items-center underline-offset-2 hover:underline"
            >
              Área das organizadoras
            </Link>
          </p>
        </footer>
      </body>
    </html>
  );
}
