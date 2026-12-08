export interface CartLineItem {
  productId: string;
  slug: string;
  name: string;
  artwork: string;
  backdrop: string;
  variantId: string;
  variantName: string;
  colorHex: string;
  /** Unit price in integer paise. */
  price: number;
  maxStock: number;
  quantity: number;
}

export interface CartTotals {
  itemCount: number;
  /** All monetary totals are integer paise. */
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
  freeShippingRemaining: number;
  freeShippingProgress: number;
}

export const PAISE_PER_RUPEE = 100;
export const FREE_SHIPPING_THRESHOLD_PAISE = 150_000;
export const STANDARD_SHIPPING_FEE_PAISE = 9_900;
export const EXPRESS_SHIPPING_FEE_PAISE = 24_900;

const PROMO_CODES: Record<string, number> = {
  ATELIER10: 0.1,
  WELCOME15: 0.15,
};

export function validatePromoCode(code: string): number {
  const normalized = code.trim().toUpperCase();
  return PROMO_CODES[normalized] ?? 0;
}

export function calculateCartTotals(
  items: readonly CartLineItem[],
  promoCode = "",
  shippingOverride?: number,
): CartTotals {
  let itemCount = 0;
  let subtotal = 0;

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (!Number.isSafeInteger(item.price) || item.price < 0) {
      throw new RangeError("Cart prices must be non-negative integer paise.");
    }
    itemCount += item.quantity;
    subtotal += item.price * item.quantity;
  }

  const discountRate = validatePromoCode(promoCode);
  const discount = Math.round(subtotal * discountRate);
  const discountedSubtotal = Math.max(0, subtotal - discount);

  const shipping =
    subtotal === 0
      ? 0
      : shippingOverride !== undefined
        ? shippingOverride
        : discountedSubtotal >= FREE_SHIPPING_THRESHOLD_PAISE
          ? 0
          : STANDARD_SHIPPING_FEE_PAISE;

  // Taxes are excluded from this MVP scope; retain a zero-valued API field.
  const tax = 0;
  const total = discountedSubtotal + shipping + tax;

  const freeShippingRemaining = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD_PAISE - discountedSubtotal,
  );
  const freeShippingProgress = Math.min(
    100,
    Math.round((discountedSubtotal / FREE_SHIPPING_THRESHOLD_PAISE) * 100),
  );

  return {
    itemCount,
    subtotal,
    discount,
    shipping,
    tax,
    total,
    freeShippingRemaining,
    freeShippingProgress,
  };
}

export function formatCurrency(amount: number): string {
  if (!Number.isSafeInteger(amount)) {
    throw new RangeError("Currency amounts must be integer paise.");
  }

  const rupees = amount / PAISE_PER_RUPEE;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: amount % PAISE_PER_RUPEE === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(rupees);
}

export function rupeesToPaise(amountRupees: number): number {
  if (!Number.isFinite(amountRupees) || amountRupees < 0) {
    throw new RangeError("Rupee amounts must be finite and non-negative.");
  }

  const amountPaise = Math.round(amountRupees * PAISE_PER_RUPEE);
  if (!Number.isSafeInteger(amountPaise)) {
    throw new RangeError("Rupee amount is outside the supported range.");
  }

  return amountPaise;
}
