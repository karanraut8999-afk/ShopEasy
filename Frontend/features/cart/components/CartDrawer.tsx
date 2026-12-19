import { memo, useCallback, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ShoppingBag, Trash2 } from "lucide-react";
import { Button, Drawer, QuantityStepper } from "@/components/ui";
import { ProductVisual } from "@/features/catalog/components/ProductVisual";
import type { ArtworkKind } from "@/features/catalog/types/product.types";
import { useCartActions, useCartState } from "../context/CartContext";
import {
  FREE_SHIPPING_THRESHOLD_PAISE,
  formatCurrency,
} from "../utils/cartMath";

export const CartDrawer = memo(function CartDrawer() {
  const navigate = useNavigate();
  const { items, totals, isDrawerOpen } = useCartState();
  const { updateQuantity, removeItem, closeDrawer } = useCartActions();
  const [navigating] = useState(false);

  const handleCheckout = useCallback(() => {
    closeDrawer();
    navigate("/checkout");
  }, [closeDrawer, navigate]);

  const handleViewCart = useCallback(() => {
    closeDrawer();
    navigate("/cart");
  }, [closeDrawer, navigate]);

  return (
    <Drawer
      isOpen={isDrawerOpen}
      onClose={closeDrawer}
      title="Your Bag"
      subtitle={`${totals.itemCount} ${totals.itemCount === 1 ? "object" : "objects"}`}
      footer={
        items.length > 0 ? (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-ink-muted">Estimated subtotal</span>
              <span className="font-semibold tabular-nums text-ink">
                {formatCurrency(totals.subtotal)}
              </span>
            </div>
            <p className="text-xs text-ink-muted">
              Taxes and promo codes calculated at checkout.
            </p>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <Button
                variant="outline"
                className="border-2 border-accent bg-surface-muted font-semibold text-accent hover:bg-[#DDE8DD]"
                onClick={handleViewCart}
              >
                View Bag
              </Button>
              <Button
                variant="primary"
                isLoading={navigating}
                onClick={handleCheckout}
                rightIcon={<ArrowRight className="h-4 w-4" />}
                className="hidden h-10 cursor-pointer items-center rounded-xl bg-[#2c4a6e] px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#223a57] md:inline-flexmt-1"

              >
                Checkout
              </Button>
            </div>
          </div>
        ) : undefined
      }
    >
      {items.length === 0 ? (
        <div className="flex h-full flex-col items-center justify-center py-12 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-surface-muted text-ink-muted">
            <ShoppingBag className="h-6 w-6" aria-hidden="true" />
          </span>
          <h3 className="mt-4 font-display text-2xl font-semibold text-ink">
            Your bag is empty
          </h3>
          <p className="mt-1.5 max-w-xs text-sm text-ink-muted">
            Explore seasonal ceramics, lighting, and textiles crafted for daily
            rituals.
          </p>
          <Button
            variant="primary"
            className="hidden h-10 cursor-pointer items-center rounded-xl bg-[#2c4a6e] px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#223a57] md:inline-flexmt-1"
            onClick={() => {
              closeDrawer();
              navigate("/shop");
            }}
          >
            Browse Objects
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          {/* Free shipping threshold bar */}
          <div className="rounded-xl border border-border bg-surface p-3.5">
            <div className="flex items-center justify-between text-xs">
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
                  for free express shipping
                </span>
              )}
              <span className="tabular-nums text-ink-subtle">
                {formatCurrency(FREE_SHIPPING_THRESHOLD_PAISE)}
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
              <div
                className="h-full rounded-full bg-ink transition-all duration-300"
                style={{ width: `${totals.freeShippingProgress}%` }}
              />
            </div>
          </div>

          {/* Line items */}
          <ul className="divide-y divide-border">
            {items.map((item) => (
              <li key={item.variantId} className="flex gap-4 py-4 first:pt-0">
                <Link
                  to={`/product/${item.slug}`}
                  onClick={closeDrawer}
                  className="h-24 w-20 shrink-0 overflow-hidden rounded-xl border border-border"
                >
                  <ProductVisual
                    artwork={item.artwork as ArtworkKind}
                    accentHex={item.colorHex}
                    backdrop={item.backdrop}
                  />
                </Link>

                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link
                        to={`/product/${item.slug}`}
                        onClick={closeDrawer}
                        className="block truncate text-sm font-medium text-ink hover:underline"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-0.5 text-xs text-ink-muted">
                        {item.variantName}
                      </p>
                    </div>
                    <span className="text-sm font-semibold tabular-nums text-ink">
                      {formatCurrency(item.price * item.quantity)}
                    </span>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <QuantityStepper
                      size="sm"
                      value={item.quantity}
                      max={item.maxStock}
                      onChange={(qty) => updateQuantity(item.variantId, qty)}
                    />

                    <button
                      type="button"
                      onClick={() => removeItem(item.variantId)}
                      aria-label={`Remove ${item.name}`}
                      className="inline-flex items-center gap-1 text-xs text-ink-muted transition-colors hover:text-danger cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Remove
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Drawer>
  );
});
