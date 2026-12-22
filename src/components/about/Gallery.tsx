import { PhotoWall } from "@/components/gallery/PhotoWall";
import { getAboutPhotos } from "@/lib/content/gallery";

const targets = { m: 1.5, t: 2.4, d: 2.9 };

export async function Gallery() {
  const photos = await getAboutPhotos();
  if (photos.length === 0) return null;
  return (
    <section className="border-t border-brand-line px-5 py-24 lg:py-32">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-6xl leading-[0.9] sm:text-7xl lg:text-8xl">Galerija</h2>
          <p className="text-sm text-brand-muted">Fotografije: Bille Art</p>
        </div>
        <PhotoWall
          photos={photos}
          label="Fotografije Adnana Goste"
          targets={targets}
          className="mt-10 lg:mt-12"
        />
      </div>
    </section>
  );
}
