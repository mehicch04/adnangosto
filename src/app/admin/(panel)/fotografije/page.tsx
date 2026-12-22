import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/admin/ui";
import { HOME_COMPETITORS, galleries, parseGallery, type GalleryId } from "@/content/gallery";
import { requireAdmin } from "@/lib/admin/auth";
import { imageSrc, smallSrc } from "@/lib/media";
import { GalleryManager } from "./GalleryManager";

export const metadata: Metadata = { title: "Fotografije" };

const tabs: { id: GalleryId; label: string; text: string }[] = [
  {
    id: "natjecatelji",
    label: "Natjecatelji",
    text: `Fotografije s pozornice. Prvih ${HOME_COMPETITORS} je i na početnoj, sve su na stranici Natjecatelji.`,
  },
  {
    id: "o-meni",
    label: "O meni",
    text: "Galerija na stranici O meni, do 10 fotografija.",
  },
];

export default async function PhotosPage({
  searchParams,
}: {
  searchParams: Promise<{ galerija?: string }>;
}) {
  const { galerija } = await searchParams;
  const active = tabs.find((t) => t.id === galerija) ?? tabs[0];
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from("site_content")
    .select("value")
    .eq("key", galleries[active.id].key)
    .maybeSingle();
  const items = (parseGallery(data?.value ?? null) ?? galleries[active.id].items).map((g) => ({
    ...g,
    src: smallSrc(imageSrc(g.path)),
  }));

  return (
    <>
      <PageHeader title="Fotografije" description={active.text} />
      <nav aria-label="Galerije" className="mt-6">
        <div className="inline-flex rounded-xl border border-white/[0.08] bg-white/[0.03] p-1">
          {tabs.map((t) => (
            <Link
              key={t.id}
              href={`/admin/fotografije?galerija=${t.id}`}
              aria-current={active.id === t.id ? "page" : undefined}
              className={`inline-flex h-9 items-center rounded-lg px-4 text-[13px] font-semibold whitespace-nowrap transition-colors ${
                active.id === t.id ? "bg-white text-brand-black" : "text-white/60 hover:text-white"
              }`}
            >
              {t.label}
            </Link>
          ))}
        </div>
      </nav>
      <GalleryManager key={active.id} id={active.id} initial={items} />
    </>
  );
}
