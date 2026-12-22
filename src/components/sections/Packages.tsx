import Link from "next/link";
import { PackagesCompare } from "@/components/sections/PackagesCompare";
import { PackagesPanels, type PackageCard } from "@/components/sections/PackagesPanels";
import { TickIcon } from "@/components/ui/icons";
import { PRICE_VAT_NOTE, formatPrice, packageCompare } from "@/content/packages";
import { getPackages } from "@/lib/content/packages";

export async function Packages() {
  const packages = await getPackages();
  const cards: PackageCard[] = packages.map((p) => ({
    slug: p.slug,
    name: p.name,
    badge: p.badge,
    audience: p.audience,
    price: formatPrice(p.price),
    anchor: formatPrice(p.anchorPrice),
    priceUnit: p.priceUnit,
    priceNote: p.priceNote,
    features: p.cardFeatures,
    compare: packageCompare[p.slug],
  }));

  return (
    <section
      id="suradnja"
      aria-labelledby="suradnja-naslov"
      className="scroll-mt-16 bg-brand-black py-20 text-white lg:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-3 sm:px-5 xl:px-10">
        <div className="mb-7 grid gap-4 px-2 sm:px-0 lg:mb-9 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-end lg:gap-16">
          <h2
            id="suradnja-naslov"
            className="font-display text-[clamp(3.75rem,17.5vw,6rem)] leading-[0.86] lg:text-[clamp(6rem,8.6vw,7.75rem)]"
          >
            Odaberi kako radimo
          </h2>
          <p className="max-w-xs text-lg leading-snug text-white/70 lg:justify-self-end lg:pb-2">
            Od prvog plana do pozornice. Odaberi što ti najviše odgovara.
          </p>
        </div>

        <PackagesPanels packages={cards} />

        <div className="px-2 sm:px-0">
          <PackagesCompare packages={cards} />
          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-start gap-3 text-[15px] font-semibold">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand-yellow text-brand-black">
                <TickIcon className="size-3.5" />
              </span>
              Prijava je besplatna i ne obvezuje te ni na što. {PRICE_VAT_NOTE}
            </p>
            <Link
              href="/cjenik"
              className="inline-flex min-h-11 items-center text-[15px] font-semibold underline decoration-brand-yellow decoration-2 underline-offset-4 transition-colors hover:text-brand-yellow"
            >
              Kompletan cjenik: konzultacije, osobni trening, seminari
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
