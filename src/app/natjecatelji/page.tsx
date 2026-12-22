import type { Metadata } from "next";
import Link from "next/link";
import { PhotoWall } from "@/components/gallery/PhotoWall";
import { PageShell } from "@/components/layout/PageShell";
import { AthleteNames } from "@/components/sections/AthleteNames";
import { AthleteResults } from "@/components/sections/AthleteResults";
import { ArrowRightIcon } from "@/components/ui/icons";
import { getCompetitorPhotos } from "@/lib/content/gallery";
import { getTexts } from "@/lib/content/texts";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Natjecatelji",
  description:
    "Natjecatelji koje je spremao Adnan Gosto: pro karte, svjetska i europska zlata i apsolutna pobjeda na Arnold Classicu.",
  alternates: { canonical: "/natjecatelji" },
};

const targets = { m: 2, t: 3.4, d: 4.9 };

export default async function CompetitorsPage() {
  const [photos, { athletes }] = await Promise.all([getCompetitorPhotos(), getTexts()]);
  return (
    <PageShell>
      <section className="px-5 pt-28 pb-10 lg:pt-40 lg:pb-14">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
            <h1 className="font-display text-[clamp(3.5rem,19vw,10rem)] leading-[0.86] lg:text-[clamp(7rem,12.4vw,10rem)]">
              Natjecatelji
            </h1>
            {athletes.medals && (
              <p className="flex items-end gap-4 lg:pb-2">
                <span className="font-display text-[clamp(5rem,20vw,8.5rem)] leading-[0.78] text-brand-yellow">
                  {athletes.medals}
                </span>
                <span className="max-w-[9.5rem] text-lg leading-tight font-semibold text-white/75">
                  osvojenih zlatnih medalja s natjecateljima
                </span>
              </p>
            )}
          </div>
          <AthleteResults className="mt-12 lg:mt-14" />
          <AthleteNames className="mt-12 lg:mt-14" />
        </div>
      </section>
      <PhotoWall
        photos={photos}
        label="Natjecatelji"
        targets={targets}
        className="px-[5px] lg:px-2"
      />
      <section className="px-5 py-20 lg:py-28">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 sm:flex-row sm:items-center">
          <p className="font-display text-5xl leading-[0.9] sm:text-6xl lg:text-7xl">
            Želiš na pozornicu?
          </p>
          <Link
            href="/paketi/natjecateljske-pripreme"
            className="group inline-flex min-h-14 items-center gap-3 rounded-full bg-brand-yellow py-2 pr-2 pl-7 text-lg font-bold text-brand-black transition-colors hover:bg-white"
          >
            Natjecateljske pripreme
            <span className="grid size-10 place-items-center rounded-full bg-brand-black text-brand-yellow transition-transform duration-300 group-hover:translate-x-1">
              <ArrowRightIcon className="size-5" />
            </span>
          </Link>
        </div>
      </section>
    </PageShell>
  );
}
