import type { Metadata } from "next";
import { Nunito, Russo_One } from "next/font/google";
import "./globals.css";
import "@/styles/globals.scss";
import { TopStrip } from "@/components/site/TopStrip";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import s from "./layout.module.scss";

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

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${nunito.variable} ${russo.variable}`}>
      <body className={s.body}>
        <a href="#conteudo" className={s.pular}>
          Pular para o conteúdo
        </a>
        <TopStrip />
        <SiteHeader />
        <main id="conteudo" className={s.main} tabIndex={-1}>
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
