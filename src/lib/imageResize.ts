import { fitWithin } from "@/lib/image";
import { createSerialQueue } from "@/lib/uploadQueue";

export const FULL_MAX_SIDE = 1600;
export const THUMB_MAX_SIDE = 480;

export type ResizedImage = {
  full: Blob;
  thumb: Blob;
  width: number;
  height: number;
  ext: "webp" | "jpg";
};

/** O navegador não conseguiu decodificar o arquivo (formato não suportado ou arquivo corrompido). */
export class UnreadableImageError extends Error {
  constructor() {
    super("unreadable image");
    this.name = "UnreadableImageError";
  }
}

let webpSupport: boolean | null = null;

/**
 * Detecta uma vez por página se o canvas sabe gerar WebP. O Safari devolve um
 * PNG em vez de falhar, o que é lento e seria descartado a cada foto.
 */
function canEncodeWebp(): boolean {
  if (webpSupport === null) {
    const probe = document.createElement("canvas");
    probe.width = probe.height = 1;
    try {
      webpSupport = probe.toDataURL("image/webp").startsWith("data:image/webp");
    } catch {
      webpSupport = false;
    }
    probe.width = probe.height = 0;
  }
  return webpSupport;
}

function toBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

/** Redesenha em canvas com o tamanho dado; isso remove EXIF e GPS. Libera o canvas ao final. */
async function render(
  bitmap: ImageBitmap,
  size: { width: number; height: number },
  webp: boolean,
): Promise<Blob | null> {
  const canvas = document.createElement("canvas");
  canvas.width = size.width;
  canvas.height = size.height;
  try {
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.drawImage(bitmap, 0, 0, size.width, size.height);
    return await (webp ? toBlob(canvas, "image/webp", 0.82) : toBlob(canvas, "image/jpeg", 0.85));
  } finally {
    // Zerar o tamanho libera a memória do canvas na hora (o iOS tem um teto total).
    canvas.width = canvas.height = 0;
  }
}

async function resizeNow(file: File): Promise<ResizedImage> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new UnreadableImageError();
  }
  try {
    const fullSize = fitWithin(bitmap.width, bitmap.height, FULL_MAX_SIDE);
    const thumbSize = fitWithin(bitmap.width, bitmap.height, THUMB_MAX_SIDE);
    if (fullSize.width === 0) throw new UnreadableImageError();

    let webp = canEncodeWebp();
    let full = await render(bitmap, fullSize, webp);
    if (webp && full?.type !== "image/webp") {
      webp = false;
      full = await render(bitmap, fullSize, false);
    }
    const thumb = await render(bitmap, thumbSize, webp);
    if (!full || !thumb) throw new Error("encode failed");
    return { full, thumb, width: fullSize.width, height: fullSize.height, ext: webp ? "webp" : "jpg" };
  } finally {
    bitmap.close();
  }
}

// Uma foto por vez: decodificar várias fotos de 12–48 MP ao mesmo tempo estoura a memória do celular.
const resizeQueue = createSerialQueue();

/**
 * Gera a versão grande (lado maior 1600 px) e a miniatura (480 px) no navegador,
 * uma foto de cada vez. Rejeita com UnreadableImageError se o navegador não
 * conseguir decodificar o arquivo.
 */
export function resizeForUpload(file: File): Promise<ResizedImage> {
  return resizeQueue(() => resizeNow(file));
}
