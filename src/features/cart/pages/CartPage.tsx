import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ShoppingBag, Tag, Trash2 } from "lucide-react";
import { Button, Input, QuantityStepper, useToast } from "@/components/ui";
import { ProductVisual } from "@/features/catalog/components/ProductVisual";
import type { ArtworkKind } from "@/features/catalog/types/product.types";
import { useCartActions, useCartState } from "../context/CartContext";
import { FREE_SHIPPING_THRESHOLD, formatCurrency } from "../utils/cartMath";

export function CartPage() {
  const { items, promoCode, totals } = useCartState();
  const { updateQuantity, removeItem, applyPromoCode, clearPromoCode } =
    useCartActions();
  const { notify } = useToast();
  const [promoInput, setPromoInput] = useState("");

  const handlePromoSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!promoInput.trim()) return;
    const ok = await applyPromoCode(promoInput);
    if (ok) {
      notify({
        tone: "success",
        title: `Code ${promoInput.trim().toUpperCase()} applied`,
      });
      setPromoInput("");
    } else {
      notify({
        tone: "error",
        title: "Invalid promo code",
        description: "Try ATELIER10 or WELCOME15.",
      });
    }
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-surface-muted text-ink-muted">
          <ShoppingBag className="h-6 w-6" aria-hidden="true" />
        </span>
        <h1 className="mt-5 font-display text-4xl font-semibold text-ink">
          Your shopping bag is empty
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Discover studio ceramics, warm lighting, and linen textiles.
        </p>
        <Link to="/shop" className="mt-7 inline-block">
          <Button variant="primary" size="lg">
            Continue Shopping
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl font-semibold text-ink">
        Shopping Bag ({totals.itemCount})
      </h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Items list */}
        <div className="lg:col-span-8">
          <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
            <div className="mb-5 rounded-xl bg-surface-muted p-4 text-xs">
              <div className="flex items-center justify-between">
                {totals.freeShippingRemaining === 0 ? (
                  <span className="font-medium text-success">
                    Complimentary express shipping unlocked
                  </span>
                ) : (
                  <span className="text-ink-muted">
                    Add{" "}
                    <strong className="text-ink">
                      {formatCurrency(totals.freeShippingRemaining)}
                    </strong>{" "}
                    more for complimentary express shipping
                  </span>
                )}
                <span className="text-ink-subtle tabular-nums">
                  {formatCurrency(FREE_SHIPPING_THRESHOLD)}
                </span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-border">
                <div
                  className="h-full rounded-full bg-ink transition-all duration-300"
                  style={{ width: `${totals.freeShippingProgress}%` }}
                />
              </div>
            </div>

            <ul className="divide-y divide-border">
              {items.map((item) => (
                <li
                  key={item.variantId}
                  className="flex flex-col gap-4 py-5 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                >
                  <Link
                    to={`/product/${item.slug}`}
                    className="h-28 w-24 shrink-0 overflow-hidden rounded-xl border border-border"
                  >
                    <ProductVisual
                      artwork={item.artwork as ArtworkKind}
                      accentHex={item.colorHex}
                      backdrop={item.backdrop}
                    />
                  </Link>

                  <div className="flex flex-1 flex-col gap-1">
                    <Link
                      to={`/product/${item.slug}`}
                      className="font-medium text-ink hover:underline"
                    >
                      {item.name}
                    </Link>
                    <p className="text-xs text-ink-muted">
                      Finish: {item.variantName}
                    </p>
                    <p className="text-xs text-ink-subtle">
                      Unit price: {formatCurrency(item.price)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <QuantityStepper
                      value={item.quantity}
                      max={item.maxStock}
                      onChange={(qty) => updateQuantity(item.variantId, qty)}
                    />
                    <span className="min-w-16 text-right font-semibold tabular-nums text-ink">
                      {formatCurrency(item.price * item.quantity)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeItem(item.variantId)}
                      aria-label={`Remove ${item.name}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-surface-muted hover:text-danger cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Summary */}
        <aside className="lg:col-span-4">
          <div className="sticky top-28 rounded-2xl border border-border bg-surface p-6">
            <h2 className="font-display text-2xl font-semibold text-ink">
              Order Summary
            </h2>

            <form onSubmit={handlePromoSubmit} className="mt-4 flex gap-2">
              <Input
                placeholder="Promo code (ATELIER10)"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                leftAdornment={<Tag className="h-3.5 w-3.5" />}
                containerClassName="flex-1"
              />
              <Button type="submit" variant="outline">
                Apply
              </Button>
            </form>

            {promoCode && (
              <div className="mt-2.5 flex items-center justify-between rounded-lg bg-success-soft px-3 py-1.5 text-xs text-success">
                <span>Promo applied: {promoCode}</span>
                <button
                  type="button"
                  onClick={clearPromoCode}
                  className="underline cursor-pointer"
                >
                  Remove
                </button>
              </div>
            )}

            <dl className="mt-5 space-y-2.5 border-t border-border pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-muted">Subtotal</dt>
                <dd className="tabular-nums text-ink">
                  {formatCurrency(totals.subtotal)}
                </dd>
              </div>
              {totals.discount > 0 && (
                <div className="flex justify-between text-success">
                  <dt>Discount ({promoCode})</dt>
                  <dd className="tabular-nums">
                    -{formatCurrency(totals.discount)}
                  </dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-ink-muted">Shipping</dt>
                <dd className="tabular-nums text-ink">
                  {totals.shipping === 0
                    ? "Complimentary"
                    : formatCurrency(totals.shipping)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-muted">Estimated Tax (8%)</dt>
                <dd className="tabular-nums text-ink">
                  {formatCurrency(totals.tax)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-border pt-3 text-base font-semibold">
                <dt className="text-ink">Total</dt>
                <dd className="tabular-nums text-ink">
                  {formatCurrency(totals.total)}
                </dd>
              </div>
            </dl>

            <Link to="/checkout" className="mt-6 block">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                rightIcon={<ArrowRight className="h-4 w-4" />}
              >
                Proceed to Checkout
              </Button>
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default CartPage;
