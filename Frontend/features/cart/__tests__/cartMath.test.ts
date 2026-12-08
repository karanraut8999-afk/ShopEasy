import { describe, expect, it } from "vitest";
import {
  calculateCartTotals,
  FREE_SHIPPING_THRESHOLD_PAISE,
  formatCurrency,
  rupeesToPaise,
  STANDARD_SHIPPING_FEE_PAISE,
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
  price: 100_000,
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
    expect(totals.freeShippingRemaining).toBe(FREE_SHIPPING_THRESHOLD_PAISE);
  });

  it("charges standard shipping below threshold and unlocks free shipping at threshold", () => {
    const below = calculateCartTotals([SAMPLE_ITEM]);
    expect(below.shipping).toBe(STANDARD_SHIPPING_FEE_PAISE);
    expect(below.freeShippingRemaining).toBe(50_000);

    const above = calculateCartTotals([{ ...SAMPLE_ITEM, quantity: 2 }]);
    expect(above.subtotal).toBe(200_000);
    expect(above.shipping).toBe(0);
    expect(above.freeShippingRemaining).toBe(0);
    expect(above.freeShippingProgress).toBe(100);
  });

  it("applies valid promo codes before checking the free shipping threshold", () => {
    const totals = calculateCartTotals(
      [{ ...SAMPLE_ITEM, quantity: 2 }],
      "atelier10",
    );
    expect(totals.discount).toBe(20_000);
    // Taxes are outside the current MVP scope.
    expect(totals.shipping).toBe(0);
    expect(totals.tax).toBe(0);
    expect(totals.total).toBe(180_000);
  });

  it("supports explicit shipping override for express checkout", () => {
    const totals = calculateCartTotals(
      [{ ...SAMPLE_ITEM, quantity: 2 }],
      "",
      24_900,
    );
    expect(totals.shipping).toBe(24_900);
    expect(totals.total).toBe(224_900);
  });

  it("rejects fractional paise instead of silently losing precision", () => {
    expect(() =>
      calculateCartTotals([{ ...SAMPLE_ITEM, price: 100.5 }]),
    ).toThrow("Cart prices must be non-negative integer paise.");
  });

  it("formats integer paise as Indian rupees", () => {
    expect(formatCurrency(149_900)).toBe("₹1,499");
    expect(formatCurrency(149_950)).toBe("₹1,499.50");
  });

  it("converts rupees to integer paise for admin price inputs", () => {
    expect(rupeesToPaise(1499.99)).toBe(149_999);
    expect(() => rupeesToPaise(-1)).toThrow();
  });
});
