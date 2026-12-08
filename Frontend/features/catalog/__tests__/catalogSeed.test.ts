import { describe, expect, it } from "vitest";
import { CATALOG_PRODUCTS } from "../data/catalog.seed";
import type { ProductCategory } from "../types/product.types";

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
});
