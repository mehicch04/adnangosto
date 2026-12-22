import Link from "next/link";
import type { PackageCard } from "@/components/sections/PackagesPanels";
import { PRICE_ANCHOR_LABEL } from "@/content/packages";

const rows: { label: string; get: (p: PackageCard) => string }[] = [
  { label: "Najbolje za", get: (p) => p.compare.bestFor },
  { label: "Praćenje", get: (p) => p.compare.tracking },
  { label: "Trajanje", get: (p) => p.compare.duration },
  { label: "Plaćanje", get: (p) => p.compare.payment },
  { label: "Najveća prednost", get: (p) => p.compare.edge },
  { label: PRICE_ANCHOR_LABEL, get: (p) => p.anchor },
];

export function PackagesCompare({ packages }: { packages: PackageCard[] }) {
  if (packages.length < 2) return null;
  return (
    <details className="faq-item group mt-10 border-y border-brand-line">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 [&::-webkit-details-marker]:hidden">
        <span className="font-display text-3xl leading-none transition-colors group-hover:text-brand-yellow sm:text-4xl">
          Usporedi pakete
        </span>
        <span className="relative grid size-11 shrink-0 place-items-center rounded-full border border-white/20 transition-[background-color,border-color,transform] duration-300 group-open:rotate-180 group-open:border-brand-yellow group-open:bg-brand-yellow">
          <span className="absolute h-0.5 w-4 bg-white group-open:bg-brand-black" />
          <span className="absolute h-4 w-0.5 bg-white transition-transform duration-300 group-open:rotate-90 group-open:opacity-0" />
        </span>
      </summary>
      <div className="faq-body -mx-5 overflow-x-auto px-5 pb-8 [scrollbar-width:thin] lg:mx-0 lg:px-0">
        <table className="w-full min-w-[56rem] table-fixed border-collapse text-left text-[15px]">
          <caption className="sr-only">Usporedba paketa</caption>
          <colgroup>
            <col className="w-36 lg:w-44" />
          </colgroup>
          <thead>
            <tr>
              <th scope="col">
                <span className="sr-only">Stavka</span>
              </th>
              {packages.map((p) => (
                <th key={p.slug} scope="col" className="py-4 pr-6 align-bottom font-normal">
                  <span className="block font-display text-[1.75rem] leading-[0.95]">{p.name}</span>
                  <span className="mt-2 block">
                    <span className="font-display text-4xl leading-none text-brand-yellow">
                      {p.price}
                    </span>
                    <span className="ml-2 text-sm font-semibold text-white/70">{p.priceUnit}</span>
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label} className="border-t border-brand-line">
                <th scope="row" className="py-4 pr-5 align-top font-semibold text-white/60">
                  {r.label}
                </th>
                {packages.map((p) => (
                  <td key={p.slug} className="py-4 pr-6 align-top leading-snug text-white/90">
                    {r.get(p)}
                  </td>
                ))}
              </tr>
            ))}
            <tr className="border-t border-brand-line">
              <th scope="row">
                <span className="sr-only">Prijava</span>
              </th>
              {packages.map((p) => (
                <td key={p.slug} className="py-5 pr-6">
                  <Link
                    href={`/prijava/${p.slug}`}
                    className="font-semibold underline decoration-brand-yellow decoration-2 underline-offset-4 transition-colors hover:text-brand-yellow"
                  >
                    Prijavi se<span className="sr-only"> za {p.name}</span>
                  </Link>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </details>
  );
}
