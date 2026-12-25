import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/icons";
import type { CoachingPackage } from "@/content/packages";

export function PackageSteps({ pkg, apply }: { pkg: CoachingPackage; apply: string }) {
  return (
    <section
      aria-labelledby="koraci"
      className="bg-brand-paper px-5 py-16 text-brand-black lg:py-28"
    >
      <div className="mx-auto max-w-[80rem]">
        <h2 id="koraci" className="title">
          Kako izgleda <br className="lg:hidden" />
          suradnja
        </h2>
        <ol className="pack-steps">
          {pkg.steps.map((s, i) => (
            <li key={s.title}>
              <span aria-hidden="true" className="pack-num">
                {i + 1}
              </span>
              <div>
                <h3 className="font-display text-[1.75rem] leading-none lg:text-[2.125rem]">
                  {s.title}
                </h3>
                <p className="mt-2 text-brand-ink-muted lg:mt-3">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-14 hidden items-center justify-between border-t border-brand-black pt-8 lg:flex">
          <p className="font-display text-4xl leading-none sm:text-5xl">Prvi korak je upitnik.</p>
          <Link href={apply} className="btn btn-dark">
            Ispuni upitnik
            <ArrowRightIcon className="btn-arrow" />
          </Link>
        </div>
      </div>
    </section>
  );
}
