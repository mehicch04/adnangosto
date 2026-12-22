import "server-only";
import { galleries, parseGallery, type GalleryId, type GalleryItem } from "@/content/gallery";
import { cachedContent } from "@/lib/content/store";
import { imageSrc, smallSrc } from "@/lib/media";

export type Photo = { src: string; small: string; alt: string; w: number; h: number };

function toPhotos(id: GalleryId, items: GalleryItem[]): Photo[] {
  const { alt } = galleries[id];
  return items.map((g, i) => {
    const src = imageSrc(g.path);
    return {
      src,
      small: smallSrc(src),
      alt: g.alt || `${alt}, fotografija ${i + 1}`,
      w: g.w ?? 2,
      h: g.h ?? 3,
    };
  });
}

function loader(id: GalleryId) {
  const fallback = toPhotos(id, galleries[id].items);
  return cachedContent<Photo[]>(
    `galerija-${id}`,
    "fotografije",
    async (db) => {
      const { data, error } = await db
        .from("site_content")
        .select("value")
        .eq("key", galleries[id].key)
        .maybeSingle();
      if (error) return null;
      const items = data ? parseGallery(data.value) : null;
      return items ? toPhotos(id, items) : fallback;
    },
    fallback,
  );
}

export const getAboutPhotos = loader("o-meni");
export const getCompetitorPhotos = loader("natjecatelji");
