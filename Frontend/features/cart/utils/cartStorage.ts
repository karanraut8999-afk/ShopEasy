import { CATALOG_PRODUCTS } from "@/features/catalog/data/catalog.seed";
import type { CartLineItem } from "./cartMath";

const PRODUCT_BY_VARIANT = new Map(
  CATALOG_PRODUCTS.flatMap((product) =>
    product.variants.map((variant) => [variant.id, { product, variant }] as const),
  ),
);

/** Rebuilds legacy guest cart rows with current catalog data and integer paise prices. */
export function migrateLegacyCartItems(value: unknown): CartLineItem[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((item: unknown) => {
    if (!item || typeof item !== "object") return [];
    const legacy = item as { variantId?: unknown; quantity?: unknown };
    if (
      typeof legacy.variantId !== "string" ||
      !Number.isInteger(legacy.quantity) ||
      (legacy.quantity as number) <= 0
    ) {
      return [];
    }

    const productInfo = PRODUCT_BY_VARIANT.get(legacy.variantId);
    if (!productInfo || productInfo.variant.stock <= 0) return [];

    const { product, variant } = productInfo;
    return [
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        artwork: product.images?.[0]?.src ?? product.artwork,
        backdrop: product.backdrop,
        variantId: variant.id,
        variantName: variant.name,
        colorHex: variant.colorHex,
        price: variant.price,
        maxStock: variant.stock,
        quantity: Math.min(legacy.quantity as number, variant.stock),
      },
    ];
  });
}
