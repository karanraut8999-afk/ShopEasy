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
    title: "Kiln Ceramics",
    countLabel: "Wheel-thrown vessels",
    artwork: "carafe",
    backdrop: "#EDE5DA",
    hex: "#9C563F",
  },
  {
    category: "Lighting",
    title: "Ambient Lighting",
    countLabel: "Architectural warmth",
    artwork: "lamp",
    backdrop: "#EAE4DD",
    hex: "#7A543E",
  },
  {
    category: "Textiles",
    title: "Loom Textiles",
    countLabel: "Alpaca & Belgian flax",
    artwork: "throw",
    backdrop: "#EFE8DF",
    hex: "#C8B9A6",
  },
  {
    category: "Objects",
    title: "Daily Objects",
    countLabel: "Stone, brass & paper",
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

  const handleCloseQuickView = useCallback(() => setQuickViewProduct(null), []);

  return (
    <div className="pb-16">
      {/* Editorial Hero */}
      <section className="relative overflow-hidden border-b border-border bg-[#191613] text-canvas">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 80% 25%, rgba(156, 86, 63, 0.35), transparent 45%), radial-gradient(circle at 12% 85%, rgba(214, 178, 138, 0.16), transparent 50%)",
          }}
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
          <div className="lg:col-span-7 animate-fade-slide-up">
            <Badge
              tone="accent"
              className="border-white/15 bg-white/10 text-[#f0c7b4]"
            >
              Winter Collection &apos;26
            </Badge>
            <h1 className="mt-5 font-display text-5xl font-medium leading-[1.04] tracking-tight text-white sm:text-6xl">
              Tactile objects crafted for unhurried living.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/75">
              Small-batch stoneware, dimmable studio lamps, and undyed Peruvian
              alpaca throws—designed to age gracefully in everyday spaces.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link to="/shop">
                <Button
                  variant="secondary"
                  size="lg"
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                >
                  Explore the Collection
                </Button>
              </Link>
              <Link to="/shop?category=Ceramics">
                <Button
                  variant="outline"
                  size="lg"
                  className="border-white/25 bg-white/5 text-white hover:bg-white/12 hover:border-white/40"
                >
                  Shop Ceramics
                </Button>
              </Link>
            </div>
          </div>

          {/* Hero showcase card */}
          <div className="lg:col-span-5">
            <Link
              to="/product/koto-stoneware-carafe"
              className="group block overflow-hidden rounded-3xl border border-white/12 bg-white/[0.06] p-4 backdrop-blur-md transition-transform duration-300 hover:-translate-y-1"
            >
              <div className="aspect-[4/4] overflow-hidden rounded-2xl">
                <ProductVisual
                  artwork="carafe"
                  accentHex="#9C563F"
                  backdrop="#EDE5DA"
                />
              </div>
              <div className="mt-4 flex items-center justify-between px-1">
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] text-[#d9a68f]">
                    Studio Signature
                  </p>
                  <p className="mt-0.5 font-display text-2xl text-white">
                    Koto Stoneware Carafe
                  </p>
                </div>
                <span className="text-sm font-semibold text-white">
                  {formatCurrency(149_900)}
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Studio Guarantees */}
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
              Small-batch artisan runs with numbered editions
            </span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <ShieldCheck
              className="h-4 w-4 shrink-0 text-accent"
              aria-hidden="true"
            />
            <span className="text-ink-muted">
              30-day home trial &amp; 2-year studio warranty
            </span>
          </div>
        </div>
      </section>

      {/* Category Collections */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
              Curated Categories
            </p>
            <h2 className="mt-1.5 font-display text-3xl font-semibold text-ink sm:text-4xl">
              Shop by Discipline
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
              className="group overflow-hidden rounded-2xl border border-border bg-surface transition-all hover:border-border-strong hover:shadow-md"
            >
              <div className="aspect-[4/3] overflow-hidden">
                <ProductVisual
                  artwork={card.artwork}
                  accentHex={card.hex}
                  backdrop={card.backdrop}
                  className="transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-4">
                <h3 className="font-display text-xl font-semibold text-ink">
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
              Season Highlights
            </p>
            <h2 className="mt-1.5 font-display text-3xl font-semibold text-ink sm:text-4xl">
              Featured Objects
            </h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1 text-sm font-medium text-ink hover:text-accent"
          >
            Shop all 12 <ArrowRight className="h-4 w-4" aria-hidden="true" />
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
