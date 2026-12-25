import type { Metadata } from "next";
import { SiteLayout } from "@/components/admin/SiteLayout";
import { TEXTS_KEY, defaultTexts, mergeTexts, type TextsSection } from "@/content/texts";
import { requireAdmin } from "@/lib/admin/auth";
import { TextsEditor } from "./TextsEditor";

export const metadata: Metadata = { title: "Tekstovi" };

const tabs: (TextsSection | "kontakt")[] = ["hero", "about", "athletes", "faq", "kontakt", "terms"];

export default async function TextsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab } = await searchParams;
  const active = tabs.find((t) => t === tab) ?? "hero";
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from("site_content")
    .select("value")
    .eq("key", TEXTS_KEY)
    .maybeSingle();
  const texts = data ? mergeTexts(data.value) : defaultTexts;

  return (
    <SiteLayout active={active === "hero" ? "/admin/tekstovi" : `/admin/tekstovi?tab=${active}`}>
      <TextsEditor key={active} tab={active} initial={texts} defaults={defaultTexts} />
    </SiteLayout>
  );
}
