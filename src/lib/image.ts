/** Lado maior (px) das imagens de botton depois de redimensionadas no navegador. */
export const BADGE_MAX_SIDE = 1024

/** Lado maior (px) da imagem de capa do evento (cartaz). */
export const COVER_MAX_SIDE = 1600

/**
 * Tamanho que cabe dentro de um quadrado `max`×`max`, mantendo a proporção.
 * Nunca amplia: se já cabe, devolve o tamanho original. Resultado sempre ≥ 1px.
 */
export function fitWithin(width: number, height: number, max: number): { width: number; height: number } {
  if (!(width > 0) || !(height > 0)) return { width: 0, height: 0 }
  const scale = Math.min(1, max / Math.max(width, height))
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  }
}
