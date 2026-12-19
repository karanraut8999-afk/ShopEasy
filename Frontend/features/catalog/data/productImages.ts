import type { ProductCategory, ProductImage } from "../types/product.types";

const IMAGE_SETS: Record<
  ProductCategory,
  readonly Omit<ProductImage, "id" | "position">[]
> = {
  Ceramics: [
    { src: "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=800&q=80", alt: "Handcrafted stoneware ceramic vase" },
    { src: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=800&q=80", alt: "Minimalist ceramic mug set" },
    { src: "https://images.unsplash.com/photo-1610701596007-11502861dcfa?w=800&q=80", alt: "Matte glazed ceramic dinner bowls" },
    { src: "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=800&q=80", alt: "Artisan ceramic teapot and pitcher" },
    { src: "https://images.unsplash.com/photo-1493106641515-6b5631de4bb9?w=800&q=80", alt: "Wheel-thrown clay vessels" },
  ],
  Lighting: [
    { src: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&q=80", alt: "Modern warm desk table lamp" },
    { src: "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=800&q=80", alt: "Sculptural pendant light fixture" },
    { src: "https://images.unsplash.com/photo-1540932239986-30128078f3c5?w=800&q=80", alt: "Ambient bedside dome lamp" },
    { src: "https://images.unsplash.com/photo-1524484485831-a92ffc0de03f?w=800&q=80", alt: "Warm brass wall sconce lighting" },
    { src: "https://images.unsplash.com/photo-1517991104123-1d56a6e81ed9?w=800&q=80", alt: "Architectural studio floor lamp" },
  ],
  Textiles: [
    { src: "https://images.unsplash.com/photo-1580301762395-21ce84d00bc6?w=800&q=80", alt: "Soft woven cotton throw blanket" },
    { src: "https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=800&q=80", alt: "Textured linen cushion covers" },
    { src: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&q=80", alt: "Breathable organic bedding linen" },
    { src: "https://images.unsplash.com/photo-1616627561839-074385245ff6?w=800&q=80", alt: "Handloom table runner and napkins" },
    { src: "https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=800&q=80", alt: "Folded neutral knit blankets" },
  ],
  Objects: [
    { src: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=800&q=80", alt: "Natural stone and wood decor tray" },
    { src: "https://images.unsplash.com/photo-1602872030219-ad2b9a54315c?w=800&q=80", alt: "Solid brass incense holder and candle" },
    { src: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80", alt: "Minimalist sculptural home accent" },
    { src: "https://images.unsplash.com/photo-1532372320572-cda25653a26d?w=800&q=80", alt: "Modern side table home object" },
    { src: "https://images.unsplash.com/photo-1519710164239-da123dc03ef4?w=800&q=80", alt: "Curated living room decorative objects" },
  ],
};

function hashOffset(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function getProductImages(
  productId: string,
  category: ProductCategory,
): ProductImage[] {
  const pool = IMAGE_SETS[category];
  const start = hashOffset(productId) % pool.length;
  return [0, 1, 2].map((position) => {
    const image = pool[(start + position) % pool.length];
    return {
      ...image,
      id: `${productId}-image-${position + 1}`,
      position,
    };
  });
}
