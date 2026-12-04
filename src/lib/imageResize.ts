import { fitWithin } from "@/lib/image";

export const FULL_MAX_SIDE = 1600;
export const THUMB_MAX_SIDE = 480;

export type ResizedImage = {
  full: Blob;
  thumb: Blob;
  width: number;
  height: number;
  ext: "webp" | "jpg";
};

function toBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

/** Redesenha em canvas com o tamanho dado; isso remove EXIF e GPS. */
async function render(
  bitmap: ImageBitmap,
  size: { width: number; height: number },
  webp: boolean,
): Promise<Blob | null> {
  const canvas = document.createElement("canvas");
  canvas.width = size.width;
  canvas.height = size.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.drawImage(bitmap, 0, 0, size.width, size.height);
  return webp ? toBlob(canvas, "image/webp", 0.82) : toBlob(canvas, "image/jpeg", 0.85);
}

/**
 * Gera a versão grande (lado maior 1600 px) e a miniatura (480 px) no navegador.
 * Rejeita se o navegador não conseguir decodificar o arquivo.
 */
export async function resizeForUpload(file: File): Promise<ResizedImage> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  try {
    const fullSize = fitWithin(bitmap.width, bitmap.height, FULL_MAX_SIDE);
    const thumbSize = fitWithin(bitmap.width, bitmap.height, THUMB_MAX_SIDE);
    if (fullSize.width === 0) throw new Error("empty image");

    let full = await render(bitmap, fullSize, true);
    const webp = full?.type === "image/webp";
    if (!webp) full = await render(bitmap, fullSize, false);
    const thumb = await render(bitmap, thumbSize, webp);
    if (!full || !thumb) throw new Error("encode failed");
    return { full, thumb, width: fullSize.width, height: fullSize.height, ext: webp ? "webp" : "jpg" };
  } finally {
    bitmap.close();
  }
}
