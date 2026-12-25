import { Photo } from "@/components/packages/Photo";
import type { PackagePageContent } from "@/content/packagePages";
import type { CoachingPackage } from "@/content/packages";

export function PackageIncludes({ pkg, page }: { pkg: CoachingPackage; page: PackagePageContent }) {
  return (
    <section aria-labelledby="sto-dobivas" className="px-5 py-16 lg:py-28">
      <div className="mx-auto grid max-w-[80rem] gap-10 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] lg:gap-16">
        <div className="lg:col-start-2 lg:row-start-1">
          <h2 id="sto-dobivas" className="title">
            Što <span className="text-brand-yellow">dobivaš</span>
          </h2>
          <div className="mt-5 max-w-2xl space-y-4 text-white/75 lg:mt-7 lg:text-lg">
            {page.lead.map((i, k) => (
              <p key={i} className={k ? "max-lg:hidden" : ""}>
                {pkg.intro[i]}
              </p>
            ))}
          </div>
        </div>

        <figure className="relative isolate aspect-[5/4] overflow-hidden rounded-card bg-brand-surface sm:aspect-[16/10] lg:row-span-2 lg:row-start-1 lg:aspect-auto lg:min-h-[640px]">
          <Photo photo={page.side} className="-z-10" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black via-black/40 via-35% to-transparent to-70%" />
          <figcaption className="absolute inset-x-5 bottom-5 lg:inset-x-7 lg:bottom-7">
            <span className="block font-display text-[4rem] leading-[0.85] text-brand-yellow lg:text-[5.75rem]">
              {page.fact.value}
            </span>
            <span className="mt-2 block max-w-xs leading-snug font-semibold lg:mt-3 lg:text-lg">
              {page.fact.text}
            </span>
          </figcaption>
        </figure>

        <ul className="grid lg:col-start-2 lg:grid-cols-2 lg:gap-x-10">
          {pkg.includes.map((item) => (
            <li key={item.title} className="border-t border-white/20 py-5 lg:pt-6 lg:pb-9">
              <h3 className="font-display text-[1.75rem] leading-none lg:text-[2.125rem]">
                {item.title}
              </h3>
              <p className="mt-2.5 text-white/70 lg:mt-3">{item.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
