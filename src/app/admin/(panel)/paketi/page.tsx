import { SubNav } from "@/components/admin/SubNav";
import { PageHeader } from "@/components/admin/ui";
import { extraPriceGroups, formatPrice, packages } from "@/content/packages";
import { packageTabs } from "@/lib/admin/nav";
import { requireAdmin } from "@/lib/admin/auth";
import {
  PACKAGE_COLUMNS,
  PRICE_LIST_KEY,
  mergePackage,
  parsePriceGroups,
  type PackageRow,
} from "@/lib/content/packages";
import { PackagesEditor, type EditorPackage } from "./PackagesEditor";
import { PriceListEditor } from "./PriceListEditor";

export const metadata = { title: "Paketi i cijene" };

export default async function PackagesAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab } = await searchParams;
  const active = tab === "cjenik" ? "cjenik" : "paketi";
  const { supabase } = await requireAdmin();
  const [{ data }, { data: content }] = await Promise.all([
    supabase.from("packages").select(PACKAGE_COLUMNS).order("position"),
    supabase.from("site_content").select("value").eq("key", PRICE_LIST_KEY).maybeSingle(),
  ]);
  const rows = (data ?? []) as PackageRow[];

  const list: EditorPackage[] = packages
    .map((base, i) => {
      const row = rows.find((r) => r.slug === base.slug);
      const p = mergePackage(base, row);
      return {
        position: row?.position ?? i + 1,
        item: {
          slug: p.slug,
          name: p.name,
          shortName: row ? (row.short_name ?? "") : p.shortName,
          badge: p.badge ?? "",
          tagline: p.tagline,
          audience: p.audience,
          price: p.price,
          priceUnit: p.priceUnit,
          priceNote: p.priceNote,
          checkIn: p.checkIn,
          features: p.cardFeatures,
          includes: p.includes,
          featured: row?.featured ?? false,
          visible: row?.is_active ?? true,
        },
      };
    })
    .sort((a, b) => a.position - b.position)
    .map((x) => x.item);

  const visible = list.filter((p) => p.visible);

  return (
    <>
      <PageHeader title="Paketi" />
      <SubNav
        label="Paketi i usluge"
        tabs={packageTabs}
        active={packageTabs[active === "cjenik" ? 1 : 0].href}
      />

      {active === "paketi" ? (
        <PackagesEditor initial={list} />
      ) : (
        <PriceListEditor
          initial={parsePriceGroups(content?.value) ?? extraPriceGroups}
          defaults={extraPriceGroups}
          online={visible.map((p) => ({
            name: p.name,
            price: `${formatPrice(Number.isFinite(p.price) ? p.price : 0)} ${p.priceUnit}`,
          }))}
        />
      )}
    </>
  );
}
