import { HeaderNav, type MenuPackage } from "@/components/sections/HeaderNav";
import { formatPrice, packageCompare } from "@/content/packages";
import { getPackages } from "@/lib/content/packages";
import { contactLink } from "@/lib/contact";
import { getTexts } from "@/lib/content/texts";

export async function SiteHeader() {
  const [packages, chat, { shop }] = await Promise.all([getPackages(), contactLink(), getTexts()]);
  const menu: MenuPackage[] = packages.map((p) => ({
    slug: p.slug,
    name: p.name,
    tag: packageCompare[p.slug].tag,
    audience: p.audience,
    features: p.cardFeatures,
    price: formatPrice(p.price),
    anchor: formatPrice(p.anchorPrice),
    unit: p.priceUnit,
  }));

  return <HeaderNav packages={menu} chat={chat} shop={shop.url || null} />;
}
