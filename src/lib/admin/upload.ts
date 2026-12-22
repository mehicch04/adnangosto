import { createClient } from "@/lib/supabase/client";
import { MEDIA_BUCKET } from "@/lib/media";

type Prepared = { blob: Blob; ext: "jpg" | "png"; type: string; width: number; height: number };

type Folder = "transformacije" | "sponzori" | "galerija" | "natjecatelji";

export async function prepareImage(
  file: File,
  maxSide: number,
  keepAlpha = false,
  quality = 0.86,
): Promise<Prepared> {
  if (!file.type.startsWith("image/")) throw new Error("Odaberi sliku (JPG, PNG ili WebP).");
  if (file.size > 25 * 1024 * 1024) throw new Error("Slika je prevelika. Najviše 25 MB.");
  const type = keepAlpha ? "image/png" : "image/jpeg";
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("canvas");
    if (!keepAlpha) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("blob"))), type, quality),
    );
    return {
      blob,
      ext: keepAlpha ? "png" : "jpg",
      type,
      width: canvas.width,
      height: canvas.height,
    };
  } catch {
    throw new Error("Ovu sliku nije moguće obraditi. Pokušaj s JPG ili PNG.");
  }
}

async function send(path: string, { blob, type }: Prepared) {
  const { error } = await createClient()
    .storage.from(MEDIA_BUCKET)
    .upload(path, blob, { contentType: type, cacheControl: "31536000", upsert: false });
  if (error) throw new Error("Slika nije poslana. Provjeri internet i pokušaj ponovo.");
}

export async function uploadImage(
  file: File,
  folder: Folder,
  {
    maxSide,
    keepAlpha = false,
    quality,
  }: { maxSide: number; keepAlpha?: boolean; quality?: number },
): Promise<string> {
  const image = await prepareImage(file, maxSide, keepAlpha, quality);
  const path = `${folder}/${crypto.randomUUID()}.${image.ext}`;
  await send(path, image);
  return path;
}

export async function uploadPhoto(
  file: File,
  folder: Folder,
  { maxSide = 2000, quality = 0.88 }: { maxSide?: number; quality?: number } = {},
): Promise<{ path: string; w: number; h: number }> {
  const [large, small] = await Promise.all([
    prepareImage(file, maxSide, false, quality),
    prepareImage(file, 1000, false, 0.84),
  ]);
  const base = `${folder}/${crypto.randomUUID()}`;
  await Promise.all([send(`${base}-l.jpg`, large), send(`${base}-s.jpg`, small)]);
  return { path: `${base}-l.jpg`, w: large.width, h: large.height };
}
