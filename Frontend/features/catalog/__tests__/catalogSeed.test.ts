import { describe, expect, it } from "vitest";
import { CATALOG_PRODUCTS } from "../data/catalog.seed";
import type { ProductCategory } from "../types/product.types";
import { wrapGalleryIndex } from "../utils/gallery";

const CATEGORIES: ProductCategory[] = [
  "Ceramics",
  "Lighting",
  "Textiles",
  "Objects",
];

describe("catalog seed", () => {
  it("contains five products in each of the four categories", () => {
    expect(CATALOG_PRODUCTS).toHaveLength(20);

    for (const category of CATEGORIES) {
      expect(
        CATALOG_PRODUCTS.filter((product) => product.category === category),
      ).toHaveLength(5);
    }
  });

  it("stores product and variant prices as safe integer paise", () => {
    for (const product of CATALOG_PRODUCTS) {
      expect(Number.isSafeInteger(product.price)).toBe(true);
      if (product.compareAtPrice !== undefined) {
        expect(Number.isSafeInteger(product.compareAtPrice)).toBe(true);
      }
      for (const variant of product.variants) {
        expect(Number.isSafeInteger(variant.price)).toBe(true);
      }
    }
  });

  it("provides three local PNG images for every product", () => {
    for (const product of CATALOG_PRODUCTS) {
      expect(product.images).toHaveLength(3);
      expect(new Set(product.images?.map((image) => image.src)).size).toBe(3);
      expect(product.images?.every((image) => image.src.endsWith(".png"))).toBe(true);
    }
  });

  it("wraps the gallery in both directions", () => {
    expect(wrapGalleryIndex(3, 3)).toBe(0);
    expect(wrapGalleryIndex(-1, 3)).toBe(2);
  });
});
