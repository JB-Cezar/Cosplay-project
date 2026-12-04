import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin – Desfiles Cosplay Cuiabá",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return <div className="mx-auto w-full max-w-md">{children}</div>;
}
