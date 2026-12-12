import type { Metadata } from "next";
import Link from "next/link";
import { ClientGallery } from "@/components/gallery/ClientGallery";
import { PageShell } from "@/components/layout/PageShell";
import { getTransformations } from "@/lib/content/transformations";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Transformacije klijenata",
  description:
    "Galerija klijenata Adnana Goste: rekreativci i natjecatelji, muškarci i žene. Prije i poslije, s pričom i rezultatom.",
  alternates: { canonical: "/transformacije" },
};

export default async function TransformationsPage() {
  const items = await getTransformations();
  return (
    <PageShell>
      <section className="px-5 pt-32 pb-14 lg:pt-44 lg:pb-20">
        <div className="mx-auto max-w-7xl">
          <p className="flex items-center gap-3 text-sm font-semibold tracking-[0.2em] text-brand-yellow uppercase">
            <span className="h-0.5 w-8 bg-brand-yellow" />
            Galerija klijenata
          </p>
          <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
            <h1 className="font-display text-6xl leading-[0.88] sm:text-7xl lg:text-8xl">
              Transformacije
            </h1>
            <p className="max-w-md text-lg text-white/70">
              Rekreativci s poslom i obvezama i natjecatelji na pozornici. Klikni na klijenta i
              pogledaj sve njegove fotografije.
            </p>
          </div>
        </div>
      </section>
      <section className="bg-brand-paper px-5 py-14 text-brand-black lg:py-20">
        <div className="mx-auto max-w-7xl">
          <ClientGallery
            items={items.map((t) => ({
              id: t.id,
              photos: t.photos,
              alt: t.alt,
              category: t.category,
              gender: t.gender,
              name: t.name,
              label: t.label,
              result: t.result,
              story: t.story,
              testimonial: t.testimonial,
            }))}
          />
          <div className="mt-16 flex flex-col items-start justify-between gap-6 border-t-2 border-brand-black pt-8 sm:flex-row sm:items-center">
            <p className="font-display text-4xl leading-none sm:text-5xl">
              Sljedeća može biti tvoja.
            </p>
            <Link
              href="/#suradnja"
              className="inline-flex min-h-12 items-center rounded-sm bg-brand-black px-7 text-[13px] font-bold tracking-[0.14em] text-white uppercase transition-colors hover:bg-brand-yellow hover:text-brand-black"
            >
              Pogledaj pakete
            </Link>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
