import { useCallback, useEffect, useMemo, useState } from "react";
import { SUBCATEGORIES } from "../data/subcategories";
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, X } from "lucide-react";
import {
  Alert,
  Button,
  Checkbox,
  Drawer,
  Input,
  ProductCardSkeleton,
  Select,
} from "@/components/ui";
import { useDebounce, useQuery } from "@/hooks";
import { adminService } from "@/services/admin.service";
import { catalogService } from "@/services/catalog.service";
import { cn } from "@/utils/cn";
import { ProductCard } from "../components/ProductCard";
import { QuickViewModal } from "../components/QuickViewModal";
import type {
  Product,
  ProductCategory,
  ProductSort,
} from "../types/product.types";

const DEFAULT_CATEGORIES: ReadonlyArray<ProductCategory | "All"> = [
  "All",
  "Ceramics",
  "Lighting",
  "Textiles",
  "Objects",
];

const SORT_OPTIONS = [
  { value: "featured", label: "Sort: Featured" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
] as const;

const PRICE_CAPS = [
  { value: "", label: "All prices" },
  { value: "1000", label: "Under ₹1,000" },
  { value: "2500", label: "Under ₹2,500" },
  { value: "5000", label: "Under ₹5,000" },
] as const;

export function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [dynamicCategories, setDynamicCategories] = useState<string[]>([
    ...DEFAULT_CATEGORIES,
  ]);

  useEffect(() => {
    adminService
      .getCategories()
      .then((res) => {
        if (res.categories.length > 0) {
          setDynamicCategories(["All", ...res.categories.map((c) => c.name)]);
        }
      })
      .catch(() => {
        // Keep defaults if API unavailable
      });
  }, []);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(
    null,
  );

  const category =
    (searchParams.get("category") as ProductCategory | "All") || "All";
  const sort = (searchParams.get("sort") as ProductSort) || "featured";
  const inStockOnly = searchParams.get("inStock") === "1";
  const maxPriceParam = searchParams.get("maxPrice") ?? "";
  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);
  const urlSearch = searchParams.get("search") ?? "";

  const [searchInput, setSearchInput] = useState(urlSearch);
  const debouncedSearch = useDebounce(searchInput, 250);

  useEffect(() => {
    setSearchInput(urlSearch);
  }, [urlSearch]);

  const updateParam = useCallback(
    (patch: Record<string, string | null>) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          Object.entries(patch).forEach(([key, value]) => {
            if (!value) {
              next.delete(key);
            } else {
              next.set(key, value);
            }
          });
          if (!("page" in patch)) {
            next.delete("page");
          }
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const effectiveSearch = debouncedSearch || urlSearch;
  const maxPrice = maxPriceParam ? Number(maxPriceParam) : undefined;

  const queryKey = useMemo(
    () =>
      `catalog:${category}:${effectiveSearch}:${sort}:${inStockOnly}:${maxPriceParam}:${page}`,
    [category, effectiveSearch, inStockOnly, maxPriceParam, page, sort],
  );

  const { data, isLoading, error, refetch } = useQuery(queryKey, () =>
    catalogService.listProducts({
      category,
      search: effectiveSearch,
      sort,
      inStockOnly,
      maxPrice,
      page,
      pageSize: 8,
    }),
  );

  const clearAllFilters = useCallback(() => {
    setSearchInput("");
    setSearchParams({}, { replace: true });
  }, [setSearchParams]);

  const hasActiveFilters =
    category !== "All" ||
    Boolean(effectiveSearch) ||
    inStockOnly ||
    Boolean(maxPriceParam) ||
    sort !== "featured";

  const filterControls = (
    <div className="flex flex-col gap-5">
      <div>
        <p className="mb-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-ink">
          Category
        </p>
        <div className="flex flex-wrap gap-2">
          {dynamicCategories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() =>
                updateParam({ category: cat === "All" ? null : cat })
              }
              className={cn(
                "relative min-h-9 cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all after:absolute after:-bottom-1 after:left-1/2 after:h-1 after:-translate-x-1/2 after:rounded-full after:transition-all",
                category === cat
                  ? "border-[#2c241e] bg-[#2c241e] text-white shadow-xs after:w-7 after:bg-gradient-to-r after:from-[#2c4a6e] after:to-[#a86444]"
                  : "border-[#d8cdbc] bg-white/90 text-ink after:w-0 hover:border-[#a86444] hover:bg-white hover:text-[#2c4a6e]",
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <Select
        label="Price Ceiling"
        options={PRICE_CAPS}
        value={maxPriceParam}
        onChange={(e) => updateParam({ maxPrice: e.target.value || null })}
      />

      <Checkbox
        label="In-stock items only"
        checked={inStockOnly}
        onChange={(e) =>
          updateParam({ inStock: e.target.checked ? "1" : null })
        }
      />

      {hasActiveFilters && (
        <Button variant="ghost" size="sm" onClick={clearAllFilters}>
          Reset all filters
        </Button>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Amazon-inspired Subcategory Strip */}
      <div className="mb-6 flex items-center gap-4 overflow-x-auto pb-2">
        {SUBCATEGORIES.filter(
          (sub) => category === "All" || sub.parentCategory === category,
        ).map((sub) => (
          <button
            key={sub.id}
            type="button"
            onClick={() =>
              updateParam({ category: sub.parentCategory, search: sub.query })
            }
            className="group flex shrink-0 cursor-pointer flex-col items-center gap-2 text-center"
          >
            <div className="h-16 w-16 overflow-hidden rounded-full border-2 border-[#dfd4c3] bg-surface p-0.5 transition-transform group-hover:scale-105 group-hover:border-[#2c4a6e]">
              <img
                src={sub.image}
                alt={sub.label}
                className="h-full w-full rounded-full object-cover"
                loading="lazy"
              />
            </div>
            <span className="max-w-20 text-xs font-medium text-ink group-hover:text-[#2c4a6e]">
              {sub.label}
            </span>
          </button>
        ))}
      </div>
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-border pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            ShopEasy Catalog
          </p>
          <h1 className="mt-1 font-display text-4xl font-semibold text-ink">
            {category === "All" ? "All Objects" : category}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            {data
              ? `${data.total} curated pieces`
              : isLoading
                ? "Loading collection..."
                : error
                  ? "Collection unavailable"
                  : "0 curated pieces"}
          </p>
        </div>

        {/* Search + Sort toolbar */}
        <div className="flex flex-wrap items-center gap-3">
          <Input
            type="search"
            value={searchInput}
            onChange={(e) => {
              const val = e.target.value;
              setSearchInput(val);
              updateParam({ search: val.trim() || null });
            }}
            placeholder="Filter by name or material..."
            leftAdornment={<Search className="h-4 w-4" />}
            rightAdornment={
              searchInput ? (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setSearchInput("");
                    updateParam({ search: null });
                  }}
                  className="text-ink-muted hover:text-ink cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : undefined
            }
            containerClassName="w-full sm:w-64"
            className="border-2 border-[#1687FF] shadow-[0_0_0_2px_rgba(22,135,255,0.10)] focus:border-[#1687FF] focus:ring-2 focus:ring-[#1687FF]/20"
          />

          <Select
            aria-label="Sort products"
            options={SORT_OPTIONS}
            value={sort}
            onChange={(e) => updateParam({ sort: e.target.value })}
            containerClassName="w-44"
          />

          <Button
            variant="outline"
            className="lg:hidden"
            leftIcon={<SlidersHorizontal className="h-4 w-4" />}
            onClick={() => setMobileFiltersOpen(true)}
          >
            Filters
          </Button>
        </div>
      </div>

      {/* Main grid: desktop sidebar + product grid */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-28 rounded-2xl border border-[#dfd4c3] bg-[#ede5d8] p-5 shadow-xs">
            {filterControls}
          </div>
        </aside>

        <div className="lg:col-span-9">
          {isLoading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <ProductCardSkeleton key={idx} />
              ))}
            </div>
          ) : error && !data ? (
            <div className="mx-auto max-w-xl rounded-2xl border border-border bg-surface p-6 text-center">
              <Alert tone="error" title="Unable to load collection">
                {error.message}
              </Alert>
              <Button
                variant="primary"
                className="mt-6"
                onClick={() => void refetch()}
              >
                Try again
              </Button>
            </div>
          ) : data && data.items.length > 0 ? (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {data.items.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onQuickView={setQuickViewProduct}
                  />
                ))}
              </div>

              {/* Pagination */}
              {data.totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={data.page <= 1}
                    onClick={() => updateParam({ page: String(data.page - 1) })}
                  >
                    Previous
                  </Button>
                  <span className="px-3 text-xs font-medium text-ink-muted tabular-nums">
                    Page {data.page} of {data.totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={data.page >= data.totalPages}
                    onClick={() => updateParam({ page: String(data.page + 1) })}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-2xl border border-border bg-surface px-6 py-16 text-center">
              <h2 className="font-display text-2xl font-semibold text-ink">
                No matching objects found
              </h2>
              <p className="mt-2 text-sm text-ink-muted">
                Try clearing a filter or broadening your search term.
              </p>
              <Button
                variant="primary"
                className="hidden h-10 cursor-pointer items-center rounded-xl bg-[#2c4a6e] px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#223a57] md:inline-flexmt-1"
                onClick={clearAllFilters}
              >
                Clear filters
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      <Drawer
        isOpen={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        title="Filter Objects"
        side="left"
        size="sm"
        footer={
          <Button
            variant="primary"
            fullWidth
            onClick={() => setMobileFiltersOpen(false)}
          >
            Show {data?.total ?? 0} results
          </Button>
        }
      >
        {filterControls}
      </Drawer>

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}

export default ShopPage;
