import type { Metadata } from "next";
import a from "@/components/admin/admin.module.scss";

export const metadata: Metadata = {
  title: "Admin – Desfiles Cosplay Cuiabá",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return <div className={a.admin}>{children}</div>;
}
