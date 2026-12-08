import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  ShieldCheck,
  ShoppingBag,
  Star,
} from "lucide-react";
import {
  Accordion,
  Badge,
  Button,
  QuantityStepper,
  Skeleton,
  useToast,
} from "@/components/ui";
import { useQuery } from "@/hooks";
import { useCartActions } from "@/features/cart/context/CartContext";
import {
  FREE_SHIPPING_THRESHOLD_PAISE,
  formatCurrency,
} from "@/features/cart/utils/cartMath";
import {
  useWishlistActions,
  useWishlistState,
} from "@/features/wishlist/context/WishlistContext";
import { catalogService } from "@/services/catalog.service";
import { cn } from "@/utils/cn";
import { ProductCard } from "../components/ProductCard";
import { ProductVisual } from "../components/ProductVisual";
import { wrapGalleryIndex } from "../utils/gallery";

export function ProductDetailPage() {
  const { slug = "" } = useParams();
  const [variantIndex, setVariantIndex] = useState(0);
  const [imageIndex, setImageIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const [quantity, setQuantity] = useState(1);

  const { addItem, openDrawer } = useCartActions();
  const { productIds } = useWishlistState();
  const { toggleWishlist } = useWishlistActions();
  const { notify } = useToast();

  const { data: product, isLoading } = useQuery(`product:${slug}`, () =>
    catalogService.getProductBySlug(slug),
  );

  useEffect(() => {
    setVariantIndex(0);
    setImageIndex(0);
    setQuantity(1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [slug]);

  const relatedProducts = useMemo(
    () => (product ? catalogService.getRelatedProducts(product, 4) : []),
    [product],
  );

  const handleAddToBag = useCallback(() => {
    if (!product) return;
    const variant = product.variants[variantIndex] ?? product.variants[0];
    if (!variant || variant.stock <= 0) return;

    addItem(product, variant, quantity);
    openDrawer();
    notify({
      tone: "success",
      title: `Added ${product.name}`,
      description: `${quantity} × ${variant.name}`,
    });
  }, [addItem, notify, openDrawer, product, quantity, variantIndex]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <Skeleton className="aspect-[4/5] rounded-3xl lg:col-span-7" />
          <div className="space-y-4 lg:col-span-5">
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-6 w-1/3" />
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-semibold text-ink">
          Object not found
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          The piece you are looking for may have left the seasonal archive.
        </p>
        <Link to="/shop" className="mt-6 inline-block">
          <Button variant="primary">Return to Shop</Button>
        </Link>
      </div>
    );
  }

  const activeVariant = product.variants[variantIndex] ?? product.variants[0];
  const outOfStock = activeVariant.stock <= 0;
  const wishlisted = productIds.includes(product.id);
  const images = product.images ?? [];
  const activeImage = images[imageIndex];
  const showImage = (index: number) => {
    if (images.length) setImageIndex(wrapGalleryIndex(index, images.length));
  };
  const showNextImage = () => showImage(imageIndex + 1);
  const showPreviousImage = () => showImage(imageIndex - 1);

  const accordionItems = [
    {
      id: "materials",
      title: "Materials & Provenance",
      content: product.materials,
    },
    {
      id: "care",
      title: "Care Instructions",
      content: product.care,
    },
    {
      id: "shipping",
      title: "Shipping & 30-Day Trial",
      content: product.shippingNote,
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <Link
        to="/shop"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Back to {product.category}
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-12">
        {/* Left: Multi-angle Gallery */}
        <div className="lg:col-span-7">
          <div className="relative overflow-hidden rounded-3xl border border-border bg-surface-muted">
            <div
              className="aspect-square touch-pan-y"
              onTouchStart={(event) => {
                touchStartX.current = event.touches[0]?.clientX ?? null;
              }}
              onTouchEnd={(event) => {
                const startX = touchStartX.current;
                const endX = event.changedTouches[0]?.clientX;
                if (startX !== null && endX !== undefined && Math.abs(endX - startX) > 40) {
                  endX < startX ? showNextImage() : showPreviousImage();
                }
                touchStartX.current = null;
              }}
            >
              <ProductVisual
                artwork={product.artwork}
                accentHex={activeVariant.colorHex}
                backdrop={product.backdrop}
                image={activeImage}
              />
            </div>
            {images.length > 1 && (
              <>
                <button type="button" onClick={showPreviousImage} aria-label="Previous product image" className="absolute left-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface/90 text-ink shadow-sm hover:bg-surface cursor-pointer">
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button type="button" onClick={showNextImage} aria-label="Next product image" className="absolute right-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface/90 text-ink shadow-sm hover:bg-surface cursor-pointer">
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
                <span className="absolute bottom-3 right-3 rounded-full bg-ink/75 px-2.5 py-1 text-[11px] font-medium text-white">
                  {imageIndex + 1} / {images.length}
                </span>
              </>
            )}
          </div>

          <div className="mt-3 grid grid-cols-3 gap-3">
            {images.map((image, idx) => (
              <button
                key={image.id}
                type="button"
                onClick={() => showImage(idx)}
                aria-label={`View image ${idx + 1}: ${image.alt}`}
                aria-pressed={imageIndex === idx}
                className={cn(
                  "aspect-[4/3] overflow-hidden rounded-xl border transition-all cursor-pointer",
                  imageIndex === idx
                    ? "border-ink ring-1 ring-ink"
                    : "border-border opacity-75 hover:opacity-100",
                )}
              >
                <ProductVisual
                  artwork={product.artwork}
                  accentHex={activeVariant.colorHex}
                  backdrop={product.backdrop}
                  image={image}
                />
              </button>
            ))}
          </div>
        </div>

        {/* Right: Product Configurator */}
        <div className="flex flex-col gap-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
                {product.category}
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
                <Star
                  className="h-3.5 w-3.5 fill-accent text-accent"
                  aria-hidden="true"
                />
                {product.rating.toFixed(1)} ({product.reviewCount} reviews)
              </span>
            </div>

            <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight text-ink">
              {product.name}
            </h1>
            <p className="mt-1 text-sm text-ink-muted">{product.subtitle}</p>

            <div className="mt-4 flex items-center gap-3">
              <span className="text-2xl font-semibold tabular-nums text-ink">
                {formatCurrency(activeVariant.price)}
              </span>
              {product.compareAtPrice && (
                <span className="text-base text-ink-subtle line-through tabular-nums">
                  {formatCurrency(product.compareAtPrice)}
                </span>
              )}
              <Badge tone={outOfStock ? "danger" : "success"}>
                {outOfStock
                  ? "Sold out"
                  : activeVariant.stock <= 5
                    ? `Only ${activeVariant.stock} left`
                    : "In stock"}
              </Badge>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-ink-muted">
            {product.description}
          </p>

          {/* Variant Selector */}
          <div>
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-ink">
                Finish:{" "}
                <span className="font-normal text-ink-muted">
                  {activeVariant.name}
                </span>
              </span>
              <span className="text-ink-subtle">SKU {activeVariant.sku}</span>
            </div>

            <div className="mt-2.5 flex flex-wrap gap-2.5">
              {product.variants.map((variant, idx) => (
                <button
                  key={variant.id}
                  type="button"
                  onClick={() => {
                    setVariantIndex(idx);
                    setQuantity(1);
                  }}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition-all cursor-pointer",
                    idx === variantIndex
                      ? "border-ink bg-ink text-canvas"
                      : "border-border bg-surface text-ink hover:border-border-strong",
                  )}
                >
                  <span
                    className="h-3.5 w-3.5 rounded-full border border-black/15"
                    style={{ backgroundColor: variant.colorHex }}
                  />
                  <span>{variant.name}</span>
                  {idx === variantIndex && (
                    <Check className="h-3 w-3" aria-hidden="true" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity + CTA */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <QuantityStepper
                value={quantity}
                max={Math.max(1, activeVariant.stock)}
                disabled={outOfStock}
                onChange={setQuantity}
              />

              <Button
                variant="primary"
                size="lg"
                fullWidth
                disabled={outOfStock}
                onClick={handleAddToBag}
                leftIcon={<ShoppingBag className="h-4 w-4" />}
              >
                {outOfStock
                  ? "Currently Unavailable"
                  : `Add to Bag — ${formatCurrency(activeVariant.price * quantity)}`}
              </Button>
            </div>

            <Button
              variant="outline"
              fullWidth
              onClick={() => {
                const added = toggleWishlist(product.id);
                notify({
                  tone: "info",
                  title: added ? "Saved to wishlist" : "Removed from wishlist",
                });
              }}
              leftIcon={
                <Heart
                  className={cn(
                    "h-4 w-4",
                    wishlisted && "fill-accent text-accent",
                  )}
                />
              }
            >
              {wishlisted ? "Saved in Wishlist" : "Save to Wishlist"}
            </Button>
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-surface-muted px-4 py-3 text-xs text-ink-muted">
            <ShieldCheck
              className="h-4 w-4 shrink-0 text-success"
              aria-hidden="true"
            />
            Complimentary express shipping on orders over {formatCurrency(FREE_SHIPPING_THRESHOLD_PAISE)}.
          </div>

          <Accordion items={accordionItems} defaultOpenId="materials" />
        </div>
      </div>

      {/* Reviews */}
      <section className="mt-16 border-t border-border pt-12">
        <h2 className="font-display text-3xl font-semibold text-ink">
          Studio Reviews ({product.reviews.length})
        </h2>
        {product.reviews.length > 0 ? (
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {product.reviews.map((review) => (
              <article
                key={review.id}
                className="rounded-2xl border border-border bg-surface p-5"
              >
                <div className="flex items-center justify-between text-xs text-ink-muted">
                  <span className="font-semibold text-ink">
                    {review.author}{" "}
                    {review.verified && (
                      <span className="ml-1 font-normal text-success">
                        · Verified Buyer
                      </span>
                    )}
                  </span>
                  <span>{review.date}</span>
                </div>
                <p className="mt-2 text-sm font-semibold text-ink">
                  {review.title}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                  {review.comment}
                </p>
              </article>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-sm text-ink-muted">
            Be the first studio member to review {product.name} after delivery.
          </p>
        )}
      </section>

      {/* Related Products */}
      <section className="mt-16 border-t border-border pt-12">
        <h2 className="font-display text-3xl font-semibold text-ink">
          Pairs Well With
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {relatedProducts.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      </section>
    </div>
  );
}

export default ProductDetailPage;
