import Link from "next/link";
import { TransformationsSlider } from "@/components/sections/TransformationsSlider";
import { getTransformations, toGalleryClient } from "@/lib/content/transformations";

export async function Transformations({
  ctaHref = "/#suradnja",
  ctaLabel = "Pogledaj pakete",
}: {
  ctaHref?: string;
  ctaLabel?: string;
} = {}) {
  const all = await getTransformations();
  if (all.length === 0) return null;
  const featured = all.filter((t) => t.featured);
  const items = (featured.length ? featured : all).slice(0, 16).map(toGalleryClient);

  return (
    <section
      id="transformacije"
      aria-labelledby="transformacije-naslov"
      className="scroll-mt-24 overflow-hidden bg-brand-paper py-20 text-brand-black lg:py-28"
    >
      <div className="mx-auto grid max-w-[82.5rem] gap-6 px-5 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-end lg:gap-16">
        <h2 id="transformacije-naslov" className="title">
          <span className="relative inline-block">
            <span
              aria-hidden="true"
              className="absolute inset-x-0 bottom-[0.09em] h-[0.1em] bg-brand-yellow"
            />
            <span className="relative">Transformacije</span>
          </span>
        </h2>
        <p className="max-w-md text-lg text-brand-ink-muted lg:justify-self-end lg:pb-2">
          Obični ljudi s poslom, obvezama i punim rasporedom. Krenuli su s viškom kilograma ili bez
          napretka godinama, a sustav se uklopio u njihov život.
        </p>
      </div>

      <TransformationsSlider items={items} />

      <div className="mx-auto max-w-[82.5rem] px-5">
        <div className="mt-12 flex flex-col items-start justify-between gap-6 border-t border-brand-black pt-8 sm:flex-row sm:items-center">
          <p className="font-display text-4xl leading-none sm:text-5xl">
            Sljedeća može biti tvoja.
          </p>
          <div className="flex flex-wrap gap-2.5">
            <Link href={ctaHref} className="btn btn-dark">
              {ctaLabel}
            </Link>
            <Link href="/transformacije" className="btn btn-ink">
              Sve transformacije ({all.length})
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
