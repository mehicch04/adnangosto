import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/icons";
import { packagePages } from "@/content/packagePages";
import { formatPrice, type CoachingPackage } from "@/content/packages";

export function OtherPackages({ packages }: { packages: CoachingPackage[] }) {
  if (packages.length === 0) return null;
  return (
    <section aria-labelledby="ostali" className="px-5 py-16 lg:py-28">
      <div className="mx-auto max-w-[80rem]">
        <h2 id="ostali" className="title-md">
          Ostali paketi
        </h2>
        <ul className="mt-7 grid gap-3 md:grid-cols-3 lg:mt-10 lg:gap-4">
          {packages.map((p) => {
            const photo = packagePages[p.slug].hero;
            return (
              <li key={p.slug}>
                <Link href={`/paketi/${p.slug}`} className="pack-other group">
                  <picture>
                    <img
                      src={photo.small.replace("-sm.webp", "-cb-sm.webp")}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      style={{ objectPosition: photo.focus }}
                    />
                  </picture>
                  <span className="pack-other-in">
                    <span className="block font-display text-[2.125rem] leading-[0.92] lg:text-[2.75rem]">
                      {p.name}
                    </span>
                    <span className="mt-2.5 flex items-end justify-between gap-4">
                      <span className="font-semibold text-white/85">
                        {formatPrice(p.price)} {p.priceUnit}
                      </span>
                      <ArrowRightIcon className="size-5 shrink-0 text-brand-yellow transition-transform duration-300 group-hover:translate-x-1" />
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
