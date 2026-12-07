import { describe, expect, it } from "vitest";
import {
  calculateCartTotals,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
  type CartLineItem,
} from "../utils/cartMath";

const SAMPLE_ITEM: CartLineItem = {
  productId: "p1",
  slug: "koto-carafe",
  name: "Koto Carafe",
  artwork: "carafe",
  backdrop: "#EDE5DA",
  variantId: "v1",
  variantName: "Ochre",
  colorHex: "#9C563F",
  price: 100,
  maxStock: 10,
  quantity: 1,
};

describe("cartMath", () => {
  it("returns zeroes for an empty cart", () => {
    const totals = calculateCartTotals([]);
    expect(totals.itemCount).toBe(0);
    expect(totals.subtotal).toBe(0);
    expect(totals.shipping).toBe(0);
    expect(totals.total).toBe(0);
    expect(totals.freeShippingRemaining).toBe(FREE_SHIPPING_THRESHOLD);
  });

  it("charges standard shipping below threshold and unlocks free shipping at threshold", () => {
    const below = calculateCartTotals([SAMPLE_ITEM]);
    expect(below.shipping).toBe(STANDARD_SHIPPING_FEE);
    expect(below.freeShippingRemaining).toBe(50);

    const above = calculateCartTotals([{ ...SAMPLE_ITEM, quantity: 2 }]);
    expect(above.subtotal).toBe(200);
    expect(above.shipping).toBe(0);
    expect(above.freeShippingRemaining).toBe(0);
    expect(above.freeShippingProgress).toBe(100);
  });

  it("applies valid promo codes before shipping threshold and tax", () => {
    const totals = calculateCartTotals(
      [{ ...SAMPLE_ITEM, quantity: 2 }],
      "atelier10",
    );
    expect(totals.discount).toBe(20);
    // Discounted subtotal = 180 -> still free shipping, 8% tax = 14.4
    expect(totals.shipping).toBe(0);
    expect(totals.tax).toBe(14.4);
    expect(totals.total).toBe(194.4);
  });

  it("supports explicit shipping override for express checkout", () => {
    const totals = calculateCartTotals(
      [{ ...SAMPLE_ITEM, quantity: 2 }],
      "",
      24,
    );
    expect(totals.shipping).toBe(24);
    expect(totals.total).toBe(240);
  });
});
