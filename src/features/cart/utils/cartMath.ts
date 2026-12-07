export interface CartLineItem {
  productId: string;
  slug: string;
  name: string;
  artwork: string;
  backdrop: string;
  variantId: string;
  variantName: string;
  colorHex: string;
  price: number;
  maxStock: number;
  quantity: number;
}

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
  freeShippingRemaining: number;
  freeShippingProgress: number;
}

export const FREE_SHIPPING_THRESHOLD = 150;
export const STANDARD_SHIPPING_FEE = 14;
export const TAX_RATE = 0.08;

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
    itemCount += item.quantity;
    subtotal += item.price * item.quantity;
  }

  const discountRate = validatePromoCode(promoCode);
  const discount = roundCurrency(subtotal * discountRate);
  const discountedSubtotal = Math.max(0, subtotal - discount);

  const shipping =
    subtotal === 0
      ? 0
      : shippingOverride !== undefined
        ? shippingOverride
        : discountedSubtotal >= FREE_SHIPPING_THRESHOLD
          ? 0
          : STANDARD_SHIPPING_FEE;

  const tax = roundCurrency(discountedSubtotal * TAX_RATE);
  const total = roundCurrency(discountedSubtotal + shipping + tax);

  const freeShippingRemaining = Math.max(
    0,
    roundCurrency(FREE_SHIPPING_THRESHOLD - discountedSubtotal),
  );
  const freeShippingProgress = Math.min(
    100,
    Math.round((discountedSubtotal / FREE_SHIPPING_THRESHOLD) * 100),
  );

  return {
    itemCount,
    subtotal: roundCurrency(subtotal),
    discount,
    shipping,
    tax,
    total,
    freeShippingRemaining,
    freeShippingProgress,
  };
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function roundCurrency(value: number): number {
  return Math.round(value * 100) / 100;
}
