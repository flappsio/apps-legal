export type GalleryCollectionId = "all" | "starter" | "tactical" | "pro" | "unique";

export interface CatalogCrosshair {
  id: number;
  code: string;
  src: string;
  pngSrc: string;
  collection: Exclude<GalleryCollectionId, "all">;
  isProInApp: boolean;
}

export const TOTAL_GALLERY_CROSSHAIRS = 304;

export function collectionForIndex(index: number): Exclude<GalleryCollectionId, "all"> {
  if (index < 50) return "starter";
  if (index < 150) return "tactical";
  if (index < 250) return "pro";
  return "unique";
}

export const CROSSHAIR_CATALOG: CatalogCrosshair[] = Array.from(
  { length: TOTAL_GALLERY_CROSSHAIRS },
  (_, index) => ({
    id: index,
    code: `#${index + 1}`,
    src: `/assets/images/crosshairs/cros_${index}.webp`,
    pngSrc: `/assets/images/crosshairs/cros_${index}.png`,
    collection: collectionForIndex(index),
    isProInApp: index >= 50,
  }),
);

export function filterCatalogCrosshairs(
  collection: GalleryCollectionId,
  query: string,
): CatalogCrosshair[] {
  const q = query.trim().toLowerCase().replace(/^#/, "");
  return CROSSHAIR_CATALOG.filter((item) => {
    if (collection !== "all" && item.collection !== collection) return false;
    if (!q) return true;
    return String(item.id + 1).includes(q) || item.code.includes(q);
  });
}

/**
 * Tints the crosshair preview on a transparent canvas and downloads it as a PNG.
 */
export async function downloadTintedCrosshairPng(
  item: CatalogCrosshair,
  color: string,
  size = 512,
): Promise<void> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.crossOrigin = "anonymous";
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error(`Failed to load ${item.src}`));
    el.src = item.src;
  });

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable");

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, size, size);
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, size, size);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("Failed to encode PNG");

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `crossio-crosshair-${item.id + 1}.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
