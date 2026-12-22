import type { Metadata } from "next";
import Link from "next/link";
import { ClientGallery } from "@/components/gallery/ClientGallery";
import { PageShell } from "@/components/layout/PageShell";
import { getTransformations, toGalleryClient } from "@/lib/content/transformations";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Transformacije klijenata",
  description:
    "Transformacije klijenata Adnana Goste, muškarci i žene. Klikni na osobu i pogledaj sve njezine fotografije.",
  alternates: { canonical: "/transformacije" },
};

export default async function TransformationsPage() {
  const items = await getTransformations();
  return (
    <PageShell>
      <section className="px-5 pt-28 pb-10 lg:pt-40 lg:pb-14">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
            <h1 className="font-display text-[clamp(3rem,16.4vw,9rem)] leading-[0.86] lg:text-[clamp(6.5rem,11vw,9rem)]">
              Transformacije
            </h1>
            <p className="max-w-md text-lg text-white/70">
              Ljudi s poslom, obvezama i punim rasporedom. Klikni na fotografiju i otvori sve
              fotografije te osobe.
            </p>
          </div>
        </div>
      </section>
      <section className="bg-brand-paper px-5 py-10 text-brand-black lg:py-14">
        <div className="mx-auto max-w-7xl">
          <ClientGallery items={items.map(toGalleryClient)} />
          <div className="mt-16 flex flex-col items-start justify-between gap-6 border-t-2 border-brand-black pt-8 sm:flex-row sm:items-center">
            <p className="font-display text-4xl leading-none sm:text-5xl">
              Sljedeća može biti tvoja.
            </p>
            <Link
              href="/#suradnja"
              className="inline-flex min-h-14 items-center rounded-full bg-brand-black px-8 text-lg font-bold text-white transition-colors hover:bg-brand-yellow hover:text-brand-black"
            >
              Pogledaj pakete
            </Link>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
