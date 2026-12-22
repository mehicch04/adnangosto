import { z } from "zod";
import { gallery } from "@/content/about";
import { competitorPhotos } from "@/content/competitors";

export const galleryItemSchema = z.object({
  path: z.string().trim().min(1).max(200),
  alt: z.string().trim().max(160).default(""),
  w: z.number().int().positive().max(20000).optional(),
  h: z.number().int().positive().max(20000).optional(),
});

export type GalleryItem = z.infer<typeof galleryItemSchema>;

export type GalleryId = "natjecatelji" | "o-meni";

export const HOME_COMPETITORS = 14;

export const galleries: Record<
  GalleryId,
  {
    key: string;
    folder: "natjecatelji" | "galerija";
    max: number;
    alt: string;
    items: GalleryItem[];
  }
> = {
  natjecatelji: {
    key: "natjecatelji",
    folder: "natjecatelji",
    max: 300,
    alt: "Natjecatelj koji se spremao s Adnanom Gostom",
    items: competitorPhotos,
  },
  "o-meni": {
    key: "galerija",
    folder: "galerija",
    max: 10,
    alt: "Adnan Gosto",
    items: gallery.map((g) => ({ path: g.src, alt: g.alt, w: g.w, h: g.h })),
  },
};

export const gallerySchema = z.array(galleryItemSchema).max(300);

export function parseGallery(raw: unknown): GalleryItem[] | null {
  let data: unknown = raw;
  if (typeof raw === "string") {
    try {
      data = JSON.parse(raw);
    } catch {
      return null;
    }
  }
  const parsed = gallerySchema.safeParse(data);
  return parsed.success ? parsed.data : null;
}
