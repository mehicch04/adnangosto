"use server";

import type { ActionResult } from "@/app/admin/actions";
import { galleries, gallerySchema, parseGallery, type GalleryId } from "@/content/gallery";
import { requireAdmin } from "@/lib/admin/auth";
import { removeMedia, uploadedPath } from "@/lib/admin/media";
import { refreshContent } from "@/lib/content/store";

const allowed = (path: string, folder: string) =>
  /^\/images\/(natjecatelji\/)?[\w-]+\.(jpg|jpeg|png|webp)$/.test(path) ||
  uploadedPath(folder).test(path);

export async function saveGallery(id: GalleryId, items: unknown): Promise<ActionResult> {
  if (!Object.hasOwn(galleries, id)) return { ok: false, message: "Nepoznata galerija." };
  const { key, folder, max } = galleries[id];
  const parsed = gallerySchema.safeParse(items);
  if (!parsed.success)
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Provjeri fotografije." };
  if (parsed.data.length > max)
    return { ok: false, message: `Galerija prima najviše ${max} fotografija.` };
  if (!parsed.data.every((g) => allowed(g.path, folder)))
    return { ok: false, message: "Neka fotografija nije ispravno poslana." };
  const { supabase } = await requireAdmin();
  const { data, error: readError } = await supabase
    .from("site_content")
    .select("value")
    .eq("key", key)
    .maybeSingle();
  if (readError) return { ok: false, message: "Baza nije dostupna. Pokušaj ponovo." };
  const { error } = await supabase
    .from("site_content")
    .upsert({ key, value: JSON.stringify(parsed.data) }, { onConflict: "key" });
  if (error) return { ok: false, message: "Galerija nije sačuvana. Pokušaj ponovo." };
  const keep = new Set(parsed.data.map((g) => g.path));
  const previous = parseGallery(data?.value ?? null) ?? [];
  await removeMedia(
    supabase,
    previous.map((g) => g.path).filter((p) => !keep.has(p)),
  );
  refreshContent("fotografije");
  return { ok: true, message: "Galerija je sačuvana i već je na sajtu." };
}
