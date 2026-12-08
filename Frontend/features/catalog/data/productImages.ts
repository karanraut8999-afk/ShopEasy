import type { ProductCategory, ProductImage } from "../types/product.types";

const IMAGE_SETS: Record<ProductCategory, readonly Omit<ProductImage, "id" | "position">[]> = {
  Ceramics: [
    { src: "/images/products/ceramics-01.png", alt: "Sculpted earthenware vessel in warm window light" },
    { src: "/images/products/ceramics-02.png", alt: "Hand-thrown ceramic bowl" },
    { src: "/images/products/ceramics-03.png", alt: "Blue and white ceramic teapot" },
  ],
  Lighting: [
    { src: "/images/products/lighting-01.png", alt: "Table lamp glowing in warm light" },
    { src: "/images/products/lighting-02.png", alt: "Sculptural table lamp in a home interior" },
    { src: "/images/products/lighting-03.png", alt: "Decorative lamp in a softly lit room" },
  ],
  Textiles: [
    { src: "/images/products/textiles-01.png", alt: "Soft woven blanket in a calm bedroom" },
    { src: "/images/products/textiles-02.png", alt: "Stack of woven textiles in varied colours" },
    { src: "/images/products/textiles-03.png", alt: "Woven blankets displayed on a shelf" },
  ],
  Objects: [
    { src: "/images/products/objects-01.png", alt: "Wooden tray styled with a vase and candle" },
    { src: "/images/products/objects-02.png", alt: "Decorative objects arranged on a wooden tray" },
    { src: "/images/products/objects-03.png", alt: "Handmade stoneware bowl in a dark setting" },
  ],
};

export function getProductImages(productId: string, category: ProductCategory): ProductImage[] {
  return IMAGE_SETS[category].map((image, position) => ({
    ...image,
    id: `${productId}-image-${position + 1}`,
    position,
  }));
}
