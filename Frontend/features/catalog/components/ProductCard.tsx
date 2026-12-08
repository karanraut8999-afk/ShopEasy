import { memo, useCallback, useState, type MouseEvent } from "react";
import { Link } from "react-router-dom";
import { Eye, Heart, Plus, Star } from "lucide-react";
import { Badge, useToast } from "@/components/ui";
import { useCartActions } from "@/features/cart/context/CartContext";
import { formatCurrency } from "@/features/cart/utils/cartMath";
import {
  useWishlistActions,
  useWishlistState,
} from "@/features/wishlist/context/WishlistContext";
import { queryCache } from "@/services/cache";
import { catalogService } from "@/services/catalog.service";
import { cn } from "@/utils/cn";
import type { Product } from "../types/product.types";
import { ProductVisual } from "./ProductVisual";

export interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product) => void;
}

export const ProductCard = memo(function ProductCard({
  product,
  onQuickView,
}: ProductCardProps) {
  const [selectedVariantIndex, setSelectedVariantIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const { addItem, openDrawer } = useCartActions();
  const { productIds } = useWishlistState();
  const { toggleWishlist } = useWishlistActions();
  const { notify } = useToast();

  const activeVariant =
    product.variants[selectedVariantIndex] ?? product.variants[0];
  const wishlisted = productIds.includes(product.id);
  const outOfStock = activeVariant.stock <= 0;

  // Prefetch PDP data on hover so navigation feels instantaneous
  const handleMouseEnter = useCallback(() => {
    setIsHovered(true);
    queryCache.prefetch(`product:${product.slug}`, () =>
      catalogService.getProductBySlug(product.slug),
    );
  }, [product.slug]);

  const handleMouseLeave = useCallback(() => {
    setIsHovered(false);
  }, []);

  const handleQuickAdd = useCallback(
    (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (outOfStock) return;
      addItem(product, activeVariant, 1);
      openDrawer();
      notify({
        tone: "success",
        title: `Added ${product.name}`,
        description: `${activeVariant.name} · ${formatCurrency(activeVariant.price)}`,
      });
    },
    [activeVariant, addItem, notify, openDrawer, outOfStock, product],
  );

  const handleWishlist = useCallback(
    (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const added = toggleWishlist(product.id);
      notify({
        tone: "info",
        title: added ? "Saved to wishlist" : "Removed from wishlist",
        description: product.name,
      });
    },
    [notify, product.id, product.name, toggleWishlist],
  );

  return (
    <article
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="group flex flex-col"
    >
      <div className="relative overflow-hidden rounded-2xl border border-border bg-surface-muted">
        <Link
          to={`/product/${product.slug}`}
          className="block aspect-[4/5] w-full overflow-hidden"
        >
          <ProductVisual
            artwork={product.artwork}
            image={product.images?.[isHovered ? 1 : 0] ?? product.images?.[0]}
            accentHex={activeVariant.colorHex}
            backdrop={product.backdrop}
            angle={isHovered ? "detail" : "front"}
          />
        </Link>

        {/* Top badges & wishlist */}
        <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between">
          <div>
            {product.badge && (
              <Badge tone={product.badge === "New" ? "dark" : "accent"}>
                {product.badge}
              </Badge>
            )}
          </div>

          <button
            type="button"
            onClick={handleWishlist}
            aria-label={
              wishlisted ? "Remove from wishlist" : "Save to wishlist"
            }
            aria-pressed={wishlisted}
            className={cn(
              "pointer-events-auto inline-flex h-8 w-8 items-center justify-center rounded-full border border-border/80 bg-surface/90 backdrop-blur-xs transition-all cursor-pointer",
              wishlisted ? "text-accent" : "text-ink-muted hover:text-ink",
            )}
          >
            <Heart
              className={cn("h-4 w-4", wishlisted && "fill-current")}
              aria-hidden="true"
            />
          </button>
        </div>

        {/* Bottom quick action bar */}
        <div className="absolute inset-x-3 bottom-3 flex items-center gap-2 opacity-100 transition-opacity duration-200 lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100">
          <button
            type="button"
            disabled={outOfStock}
            onClick={handleQuickAdd}
            className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl bg-ink/95 px-3 text-xs font-medium text-canvas backdrop-blur-xs transition-colors hover:bg-ink disabled:cursor-not-allowed disabled:bg-ink/40 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            {outOfStock ? "Out of stock" : "Quick add"}
          </button>

          {onQuickView && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                onQuickView(product);
              }}
              aria-label={`Quick view ${product.name}`}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-surface/95 text-ink backdrop-blur-xs hover:bg-surface cursor-pointer"
            >
              <Eye className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Product meta */}
      <div className="mt-3 flex flex-col gap-1.5">
        <div className="flex items-start justify-between gap-2">
          <Link
            to={`/product/${product.slug}`}
            className="font-medium text-sm text-ink transition-colors hover:text-accent"
          >
            {product.name}
          </Link>
          <div className="flex shrink-0 items-baseline gap-1.5 text-sm tabular-nums">
            <span className="font-semibold text-ink">
              {formatCurrency(activeVariant.price)}
            </span>
            {product.compareAtPrice && (
              <span className="text-xs text-ink-subtle line-through">
                {formatCurrency(product.compareAtPrice)}
              </span>
            )}
          </div>
        </div>

        <p className="text-xs text-ink-muted">{product.subtitle}</p>

        {/* Swatches + rating */}
        <div className="mt-1 flex items-center justify-between gap-2">
          <div
            className="flex items-center gap-1.5"
            role="group"
            aria-label="Finish options"
          >
            {product.variants.map((variant, index) => (
              <button
                key={variant.id}
                type="button"
                title={variant.name}
                aria-label={`Select ${variant.name}`}
                aria-pressed={index === selectedVariantIndex}
                onClick={() => setSelectedVariantIndex(index)}
                className={cn(
                  "h-4 w-4 rounded-full border transition-transform cursor-pointer",
                  index === selectedVariantIndex
                    ? "scale-110 border-ink ring-1 ring-ink ring-offset-1"
                    : "border-border-strong hover:scale-105",
                )}
                style={{ backgroundColor: variant.colorHex }}
              />
            ))}
          </div>

          <span className="inline-flex items-center gap-1 text-xs text-ink-muted tabular-nums">
            <Star
              className="h-3 w-3 fill-accent text-accent"
              aria-hidden="true"
            />
            {product.rating.toFixed(1)}
          </span>
        </div>
      </div>
    </article>
  );
});
