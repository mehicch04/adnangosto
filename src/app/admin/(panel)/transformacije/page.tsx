import type { Metadata } from "next";
import { SubNav } from "@/components/admin/SubNav";
import { PageHeader } from "@/components/admin/ui";
import { photoTabs } from "@/lib/admin/nav";
import { requireAdmin } from "@/lib/admin/auth";
import { TRANSFORMATION_COLUMNS, type TransformationRow } from "@/lib/content/transformations";
import { imageSrc } from "@/lib/media";
import { TransformationsManager, type AdminTransformation } from "./TransformationsManager";

export const metadata: Metadata = { title: "Transformacije" };

export default async function TransformationsPage({
  searchParams,
}: {
  searchParams: Promise<{ nova?: string }>;
}) {
  const { nova } = await searchParams;
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from("transformations")
    .select(TRANSFORMATION_COLUMNS)
    .order("position");
  const items: AdminTransformation[] = ((data ?? []) as TransformationRow[]).map((r) => ({
    id: r.id,
    image: r.image ?? "",
    src: r.image ? imageSrc(r.image) : null,
    images: r.images ?? [],
    extraSrc: (r.images ?? []).map(imageSrc),
    gender: r.gender ?? "muski",
    featured: Boolean(r.featured),
    name: r.client_name ?? "",
    label: r.client_label ?? "",
    result: r.result ?? "",
    story: r.story ?? "",
    testimonial: r.testimonial ?? "",
    visible: r.is_active,
  }));

  return (
    <>
      <PageHeader title="Fotografije" />
      <SubNav label="Galerije" tabs={photoTabs} active={photoTabs[0].href} />
      <TransformationsManager initial={items} startNew={nova === "1"} />
    </>
  );
}
