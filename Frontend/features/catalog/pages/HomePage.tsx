import { useCallback, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ShieldCheck, Sparkles, Truck } from "lucide-react";
import { Badge, Button } from "@/components/ui";
import { CATALOG_PRODUCTS } from "@/services/catalog.service";
import type { Product, ProductCategory } from "../types/product.types";
import { ProductCard } from "../components/ProductCard";
import { ProductVisual } from "../components/ProductVisual";
import { QuickViewModal } from "../components/QuickViewModal";
import {
  FREE_SHIPPING_THRESHOLD_PAISE,
  formatCurrency,
} from "@/features/cart/utils/cartMath";

const COLLECTION_CARDS: ReadonlyArray<{
  category: ProductCategory;
  title: string;
  countLabel: string;
  artwork: Product["artwork"];
  backdrop: string;
  hex: string;
}> = [
  {
    category: "Ceramics",
    title: "Ceramics",
    countLabel: "Clayware, vases and table pieces",
    artwork: "carafe",
    backdrop: "#EDE5DA",
    hex: "#9C563F",
  },
  {
    category: "Lighting",
    title: "Lighting",
    countLabel: "Warm light for slower evenings",
    artwork: "lamp",
    backdrop: "#EAE4DD",
    hex: "#7A543E",
  },
  {
    category: "Textiles",
    title: "Textiles",
    countLabel: "Soft textures for everyday living",
    artwork: "throw",
    backdrop: "#EFE8DF",
    hex: "#C8B9A6",
  },
  {
    category: "Objects",
    title: "Home accents",
    countLabel: "Small details that make a room feel yours",
    artwork: "tray",
    backdrop: "#ECE7E0",
    hex: "#B6925A",
  },
];

export function HomePage() {
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(
    null,
  );

  const featuredProducts = useMemo(
    () => CATALOG_PRODUCTS.filter((p) => p.featured).slice(0, 4),
    [],
  );
  const signatureProduct = CATALOG_PRODUCTS[0];

  const handleCloseQuickView = useCallback(() => setQuickViewProduct(null), []);

  return (
    <div className="pb-16">
      {/* Editorial Hero */}
      <section className="relative overflow-hidden border-b border-border bg-canvas text-ink">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 15% 15%, rgba(255, 255, 255, 0.85), transparent 48%), radial-gradient(circle at 80% 85%, rgba(49, 91, 69, 0.10), transparent 45%)",
          }}
        />

        <div className="relative mx-auto grid w-full min-w-0 max-w-7xl grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
          <div className="w-full min-w-0 animate-fade-slide-up lg:col-span-7">
            <Badge
              tone="accent"
            className="border-accent/15 bg-white/75 text-accent"
            >
              Made for Indian homes
            </Badge>
            <h1 className="mt-5 max-w-3xl break-words font-display text-4xl font-normal leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-6xl">
              Thoughtful pieces for the Indian home.
            </h1>
            <p className="mt-5 min-w-0 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
              Distinctive décor, warm lighting and everyday textiles, chosen to make home feel more like yours.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link to="/shop">
                <Button
                  variant="outline"
                  size="lg"
                  rightIcon={<ArrowRight className="border-border-strong bg-white/70 text-ink hover:bg-white hover:border-accent/40" />}
                >
                  Shop all collections
                </Button>
              </Link>
              <Link to="/shop?category=Ceramics">
                <Button
                  variant="outline"
                  size="lg"
                  className="border-border-strong bg-white/70 text-ink hover:bg-white hover:border-accent/40"
                >
                  Explore ceramics
                </Button>
              </Link>
            </div>
          </div>

          {/* Hero showcase card */}
          <div className="w-full min-w-0 lg:col-span-5">
            <Link
              to="/product/koto-stoneware-carafe"
              className="group block w-full min-w-0 overflow-hidden rounded-xl border border-white/80 bg-white p-3 shadow-sm transition-transform duration-300 hover:-translate-y-1 sm:p-4"
            >
              <div className="aspect-[4/4] overflow-hidden rounded-lg">
                <ProductVisual
                  artwork="carafe"
                  accentHex="#9C563F"
                  backdrop="#EDE5DA"
                  image={signatureProduct?.images?.[0]}
                />
              </div>
              <div className="mt-4 flex items-center justify-between px-1">
                <div>
                  <p className="text-xs uppercase tracking-[0.14em] text-accent">
                    A considered favourite
                  </p>
                  <p className="mt-0.5 font-display text-2xl text-ink">
                    {signatureProduct?.name}
                  </p>
                </div>
                <span className="text-sm font-semibold text-ink">
                  {formatCurrency(signatureProduct?.variants[0]?.price ?? 0)}
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Store information */}
      <section className="border-b border-border bg-surface">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:grid-cols-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 text-sm">
            <Truck
              className="h-4 w-4 shrink-0 text-accent"
              aria-hidden="true"
            />
            <span className="text-ink-muted">
              Free express shipping on orders over{" "}
              <strong className="text-ink">
                {formatCurrency(FREE_SHIPPING_THRESHOLD_PAISE)}
              </strong>
            </span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <Sparkles
              className="h-4 w-4 shrink-0 text-accent"
              aria-hidden="true"
            />
            <span className="text-ink-muted">
              Thoughtful details, made for everyday living
            </span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <ShieldCheck
              className="h-4 w-4 shrink-0 text-accent"
              aria-hidden="true"
            />
            <span className="text-ink-muted">
              Cash on delivery available at checkout
            </span>
          </div>
        </div>
      </section>

      {/* Category Collections */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              Shop by category
            </p>
            <h2 className="mt-1.5 font-display text-3xl font-semibold text-ink sm:text-4xl">
              Find your kind of home
            </h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1 text-sm font-medium text-ink hover:text-accent"
          >
            View all <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-7 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
          {COLLECTION_CARDS.map((card) => (
            <Link
              key={card.category}
              to={`/shop?category=${card.category}`}
              className="group overflow-hidden rounded-lg border border-border bg-surface transition-colors hover:border-accent/40"
            >
              <div className="aspect-[4/3] overflow-hidden">
                <ProductVisual
                  artwork={card.artwork}
                  accentHex={card.hex}
                  backdrop={card.backdrop}
                  image={CATALOG_PRODUCTS.find((product) => product.category === card.category)?.images?.[0]}
                  className="transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-4">
                <h3 className="font-display text-xl font-medium text-ink">
                  {card.title}
                </h3>
                <p className="mt-0.5 text-xs text-ink-muted">
                  {card.countLabel}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
              Customer favourites
            </p>
            <h2 className="mt-1.5 font-display text-3xl font-semibold text-ink sm:text-4xl">
              Pieces for everyday living
            </h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1 text-sm font-medium text-ink hover:text-accent"
          >
            Shop all 20 <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featuredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onQuickView={setQuickViewProduct}
            />
          ))}
        </div>
      </section>

      <QuickViewModal
        product={quickViewProduct}
        onClose={handleCloseQuickView}
      />
    </div>
  );
}

export default HomePage;
