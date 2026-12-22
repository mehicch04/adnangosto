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
      <div className="mx-auto grid max-w-7xl gap-6 px-5 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-end lg:gap-16">
        <h2
          id="transformacije-naslov"
          className="font-display text-[clamp(3rem,16.4vw,9rem)] leading-[0.86] lg:text-[clamp(6.5rem,11vw,9rem)]"
        >
          <span className="relative inline-block">
            <span
              aria-hidden="true"
              className="absolute inset-x-0 bottom-[0.06em] h-[0.3em] bg-brand-yellow"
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

      <div className="mx-auto max-w-7xl px-5">
        <div className="mt-12 flex flex-col items-start justify-between gap-6 border-t-2 border-brand-black pt-8 sm:flex-row sm:items-center">
          <p className="font-display text-4xl leading-none sm:text-5xl">
            Sljedeća može biti tvoja.
          </p>
          <div className="flex w-full flex-wrap gap-3 sm:w-auto">
            <Link
              href="/transformacije"
              className="inline-flex min-h-14 items-center justify-center rounded-full border-2 border-brand-black px-7 text-lg font-bold transition-colors hover:bg-brand-black hover:text-white max-sm:w-full"
            >
              Sve transformacije ({all.length})
            </Link>
            <Link
              href={ctaHref}
              className="inline-flex min-h-14 items-center justify-center rounded-full bg-brand-black px-7 text-lg font-bold text-white transition-colors hover:bg-brand-yellow hover:text-brand-black max-sm:w-full"
            >
              {ctaLabel}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
