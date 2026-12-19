import { memo, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ShoppingBag } from "lucide-react";
import {
  Badge,
  Button,
  Modal,
  QuantityStepper,
  useToast,
} from "@/components/ui";
import { useCartActions } from "@/features/cart/context/CartContext";
import { formatCurrency } from "@/features/cart/utils/cartMath";
import { cn } from "@/utils/cn";
import type { Product } from "../types/product.types";
import { ProductVisual } from "./ProductVisual";

export interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
}

export const QuickViewModal = memo(function QuickViewModal({
  product,
  onClose,
}: QuickViewModalProps) {
  const [variantIndex, setVariantIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const { addItem, openDrawer } = useCartActions();
  const { notify } = useToast();

  useEffect(() => {
    setVariantIndex(0);
    setQuantity(1);
  }, [product?.id]);

  if (!product) return null;

  const variant = product.variants[variantIndex] ?? product.variants[0];
  const outOfStock = variant.stock <= 0;

  const handleAdd = () => {
    if (outOfStock) return;
    addItem(product, variant, quantity);
    onClose();
    openDrawer();
    notify({
      tone: "success",
      title: `Added ${product.name}`,
      description: `${quantity} × ${variant.name}`,
    });
  };

  return (
    <Modal
      isOpen={Boolean(product)}
      onClose={onClose}
      title={product.name}
      description={product.subtitle}
      size="lg"
    >
      <div className="grid gap-6 sm:grid-cols-12">
        <div className="overflow-hidden rounded-2xl border border-border sm:col-span-5">
          <div className="aspect-[4/5]">
            <ProductVisual
              artwork={product.artwork}
              image={product.images?.[0]}
              accentHex={variant.colorHex}
              backdrop={product.backdrop}
            />
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 sm:col-span-7">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="text-xl font-semibold tabular-nums text-ink">
                {formatCurrency(variant.price)}
              </span>
              {product.compareAtPrice && (
                <span className="text-sm text-ink-subtle line-through tabular-nums">
                  {formatCurrency(product.compareAtPrice)}
                </span>
              )}
              <Badge tone={outOfStock ? "danger" : "success"}>
                {outOfStock ? "Sold out" : `${variant.stock} in stock`}
              </Badge>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              {product.description}
            </p>

            <div className="mt-5">
              <p className="text-xs font-medium text-ink">
                Finish: <span className="text-ink-muted">{variant.name}</span>
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.variants.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setVariantIndex(idx);
                      setQuantity(1);
                    }}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                      idx === variantIndex
                        ? "border-ink bg-ink text-canvas"
                        : "border-border bg-surface text-ink hover:border-border-strong",
                    )}
                  >
                    <span
                      className="h-3 w-3 rounded-full border border-black/15"
                      style={{ backgroundColor: item.colorHex }}
                    />
                    {item.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-border pt-4">
            <div className="flex items-center gap-3">
              <QuantityStepper
                value={quantity}
                max={Math.max(1, variant.stock)}
                disabled={outOfStock}
                onChange={setQuantity}
              />
              <Button
                variant="primary"
                fullWidth
                disabled={outOfStock}
                onClick={handleAdd}
                leftIcon={<ShoppingBag className="h-4 w-4" />}
                className="hidden h-10 cursor-pointer items-center rounded-xl bg-[#2c4a6e] px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#223a57] md:inline-flexmt-1"
              >
                {outOfStock ? "Out of Stock" : "Add to Bag"}
              </Button>
            </div>

            <Link
              to={`/product/${product.slug}`}
              onClick={onClose}
              className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink"
            >
              View full details{" "}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </Modal>
  );
});
