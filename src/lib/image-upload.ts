// Browser-side image handling for the admin panel: validates the file, resizes it and stores it.
// Storage rules only accept uploads from the signed-in administrator.
import { supabase } from "@/integrations/supabase/client";

export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
export const MAX_ORIGINAL_BYTES = 20 * 1024 * 1024;
const MAX_SIDE = 2000;
const MEDIA_PREFIX = "/api/public/media/";

export function validateImageFile(file: File): string | null {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    return `"${file.name}": formato não aceito. Use JPG, PNG, WebP ou AVIF.`;
  }
  if (file.size > MAX_ORIGINAL_BYTES) {
    return `"${file.name}": a imagem tem mais de 20 MB.`;
  }
  return null;
}

/** Decodes the file (which also proves it really is an image), limits its size and re-encodes it as WebP. */
async function optimizeImage(file: File): Promise<Blob> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error(`"${file.name}" não é uma imagem válida.`);
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Não foi possível processar a imagem.");
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.84));
  if (!blob) throw new Error("Não foi possível processar a imagem.");
  return blob;
}

export type UploadedImage = { url: string; storagePath: string };

export async function uploadCatalogImage(file: File, folder: string): Promise<UploadedImage> {
  const problem = validateImageFile(file);
  if (problem) throw new Error(problem);
  const blob = await optimizeImage(file);
  const storagePath = `${folder}/${crypto.randomUUID()}.webp`;
  const { error } = await supabase.storage
    .from("catalog")
    .upload(storagePath, blob, { contentType: "image/webp", cacheControl: "31536000", upsert: false });
  if (error) throw new Error("Não foi possível enviar a imagem. Verifique a sua sessão e tente novamente.");
  return { url: `${MEDIA_PREFIX}${storagePath}`, storagePath };
}

export async function removeCatalogFiles(storagePaths: string[]): Promise<void> {
  const paths = storagePaths.filter(Boolean);
  if (paths.length === 0) return;
  const { error } = await supabase.storage.from("catalog").remove(paths);
  if (error) console.error("storage cleanup failed", error.message);
}

/** Storage path for an image address served by this app, or null for images hosted elsewhere. */
export function storagePathFromUrl(url: string | null | undefined): string | null {
  return url?.startsWith(MEDIA_PREFIX) ? url.slice(MEDIA_PREFIX.length) : null;
}
