import { useMemo } from "react";
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui";
import { ProductCard } from "@/features/catalog/components/ProductCard";
import { CATALOG_PRODUCTS } from "@/services/catalog.service";
import { useWishlistState } from "../context/WishlistContext";

export function WishlistPage() {
  const { productIds } = useWishlistState();

  const savedProducts = useMemo(() => {
    const idSet = new Set(productIds);
    return CATALOG_PRODUCTS.filter((item) => idSet.has(item.id));
  }, [productIds]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
          Curated Selection
        </p>
        <h1 className="mt-1 font-display text-4xl font-semibold text-ink">
          Saved Objects ({savedProducts.length})
        </h1>
      </div>

      {savedProducts.length === 0 ? (
        <div className="mx-auto max-w-md py-20 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-surface-muted text-ink-muted">
            <Heart className="h-6 w-6" aria-hidden="true" />
          </span>
          <h2 className="mt-5 font-display text-3xl font-semibold text-ink">
            No saved pieces yet
          </h2>
          <p className="mt-2 text-sm text-ink-muted">
            Tap the heart icon on any object to keep a personal shortlist across
            visits.
          </p>
          <Link to="/shop" className="mt-7 inline-block">
            <Button variant="primary"
            className="hidden h-10 cursor-pointer items-center rounded-xl bg-[#2c4a6e] px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#223a57] md:inline-flexmt-1">
              Explore Objects</Button>
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {savedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

export default WishlistPage;
