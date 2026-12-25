import type { Metadata, Viewport } from "next";
import { AdminShell } from "@/components/admin/AdminShell";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = {
  title: "Panel",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#0a0a0a", colorScheme: "light" };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { supabase } = await requireAdmin();
  const { count } = await supabase
    .from("applications")
    .select("id", { count: "exact", head: true })
    .eq("status", "nova")
    .is("archived_at", null);
  return <AdminShell fresh={count ?? 0}>{children}</AdminShell>;
}
