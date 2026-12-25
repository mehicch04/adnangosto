import { TickIcon } from "@/components/ui/icons";
import type { CoachingPackage } from "@/content/packages";

export function PackageFit({ pkg }: { pkg: CoachingPackage }) {
  return (
    <section
      aria-labelledby="za-tebe"
      className="bg-brand-paper px-5 py-16 text-brand-black lg:py-28"
    >
      <div className="mx-auto grid max-w-[80rem] gap-9 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] lg:gap-16">
        <div>
          <h2 id="za-tebe" className="title">
            Za tebe
            <br />
            je ako
          </h2>
          <p className="mt-5 max-w-xs text-lg leading-snug text-brand-ink-muted lg:mt-7">
            {pkg.audience}
          </p>
        </div>
        <ul className="border-t-2 border-brand-black lg:mt-2">
          {pkg.forWho.map((f) => (
            <li
              key={f}
              className="flex gap-4 border-b border-brand-black/15 py-5 text-xl leading-snug font-semibold text-pretty lg:gap-6 lg:py-7 lg:text-[1.75rem] lg:leading-[1.25]"
            >
              <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg bg-brand-yellow lg:mt-1 lg:size-8">
                <TickIcon className="size-4 lg:size-[18px]" />
              </span>
              {f}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
