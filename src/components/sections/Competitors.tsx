import Link from "next/link";
import { PhotoWall } from "@/components/gallery/PhotoWall";
import { AthleteNames } from "@/components/sections/AthleteNames";
import { AthleteResults } from "@/components/sections/AthleteResults";
import { ArrowRightIcon } from "@/components/ui/icons";
import { HOME_COMPETITORS } from "@/content/gallery";
import { getCompetitorPhotos } from "@/lib/content/gallery";
import { getTexts } from "@/lib/content/texts";

const targets = { m: 2, t: 3.4, d: 4.7 };

export async function Competitors({
  ctaHref = "/paketi/natjecateljske-pripreme",
}: {
  ctaHref?: string;
} = {}) {
  const [photos, { athletes }] = await Promise.all([getCompetitorPhotos(), getTexts()]);

  return (
    <section
      id="rezultati"
      aria-labelledby="natjecatelji-naslov"
      className="scroll-mt-20 overflow-hidden py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[82.5rem] px-5">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <h2 id="natjecatelji-naslov" className="title">
            Spremanje
            <br />
            <span className="text-brand-yellow">natjecatelja</span>
          </h2>
          {athletes.medals && (
            <p className="flex items-end gap-4 lg:pb-2">
              <span className="font-display text-[clamp(4.5rem,18vw,7.25rem)] leading-[0.78]">
                {athletes.medals}
              </span>
              <span className="max-w-[9.5rem] text-lg leading-tight font-semibold text-white/75">
                osvojenih zlatnih medalja s natjecateljima
              </span>
            </p>
          )}
        </div>
        <AthleteResults className="mt-12 lg:mt-16" />
      </div>

      {photos.length > 0 && (
        <PhotoWall
          photos={photos}
          label="Natjecatelji"
          targets={targets}
          show={HOME_COMPETITORS}
          showMobile={9}
          className="mt-12 px-[5px] lg:mt-16 lg:px-2"
          tail={
            <Link
              href={ctaHref}
              className="group flex h-full min-h-44 flex-col justify-between gap-6 rounded-tile bg-brand-yellow p-5 text-brand-black transition-colors duration-300 hover:bg-white lg:p-7"
            >
              <span className="font-display text-[clamp(2.75rem,4vw,4.25rem)] leading-[0.88]">
                Želiš na
                <br />
                pozornicu?
              </span>
              <span className="flex items-center justify-between gap-3 font-bold">
                Prijavi se za pripremu
                <ArrowRightIcon className="size-6 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
              </span>
            </Link>
          }
        />
      )}

      <div className="mx-auto max-w-[82.5rem] px-5">
        <div className="mt-8 flex justify-center lg:mt-10">
          <Link href="/natjecatelji" className="btn btn-line">
            Sve fotografije ({photos.length})
            <ArrowRightIcon className="btn-arrow" />
          </Link>
        </div>
        <AthleteNames className="mt-12 lg:mt-16" />
      </div>
    </section>
  );
}
