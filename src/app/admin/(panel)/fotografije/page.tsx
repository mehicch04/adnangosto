import type { Metadata } from "next";
import { SubNav } from "@/components/admin/SubNav";
import { PageHeader } from "@/components/admin/ui";
import { galleries, parseGallery, type GalleryId } from "@/content/gallery";
import { requireAdmin } from "@/lib/admin/auth";
import { photoTabs } from "@/lib/admin/nav";
import { imageSrc, smallSrc } from "@/lib/media";
import { GalleryManager } from "./GalleryManager";

export const metadata: Metadata = { title: "Fotografije" };

export default async function PhotosPage({
  searchParams,
}: {
  searchParams: Promise<{ galerija?: string }>;
}) {
  const { galerija } = await searchParams;
  const active: GalleryId = galerija === "o-meni" ? "o-meni" : "natjecatelji";
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from("site_content")
    .select("value")
    .eq("key", galleries[active].key)
    .maybeSingle();
  const items = (parseGallery(data?.value ?? null) ?? galleries[active].items).map((g) => ({
    ...g,
    src: smallSrc(imageSrc(g.path)),
  }));

  return (
    <>
      <PageHeader title="Fotografije" />
      <SubNav
        label="Galerije"
        tabs={photoTabs}
        active={photoTabs[active === "o-meni" ? 2 : 1].href}
      />
      <GalleryManager key={active} id={active} initial={items} />
    </>
  );
}
