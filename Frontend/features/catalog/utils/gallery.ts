export function wrapGalleryIndex(index: number, imageCount: number): number {
  if (imageCount <= 0) return 0;
  return ((index % imageCount) + imageCount) % imageCount;
}
