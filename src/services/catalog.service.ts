import { CATALOG_PRODUCTS } from "../features/catalog/data/catalog.seed";
import type {
  PaginatedProducts,
  Product,
  ProductQueryParams,
} from "../features/catalog/types/product.types";
import { apiRequest } from "./api.client";

export { CATALOG_PRODUCTS };

export const catalogService = {
  async listProducts(
    params: ProductQueryParams = {},
  ): Promise<PaginatedProducts> {
    const search = new URLSearchParams();
    if (params.category && params.category !== "All") {
      search.set("category", params.category);
    }
    if (params.search?.trim()) search.set("search", params.search.trim());
    if (params.sort) search.set("sort", params.sort);
    if (params.inStockOnly) search.set("inStockOnly", "1");
    if (params.maxPrice !== undefined)
      search.set("maxPrice", String(params.maxPrice));
    if (params.page) search.set("page", String(params.page));
    if (params.pageSize) search.set("pageSize", String(params.pageSize));

    const qs = search.toString();
    return apiRequest<PaginatedProducts>(`/products${qs ? `?${qs}` : ""}`);
  },

  async getProductBySlug(slug: string): Promise<Product | null> {
    try {
      return await apiRequest<Product>(`/products/${encodeURIComponent(slug)}`);
    } catch {
      return null;
    }
  },

  getRelatedProducts(product: Product, limit = 4): Product[] {
    return CATALOG_PRODUCTS.filter(
      (item) => item.id !== product.id && item.category === product.category,
    )
      .concat(
        CATALOG_PRODUCTS.filter(
          (item) =>
            item.id !== product.id && item.category !== product.category,
        ),
      )
      .slice(0, limit);
  },
};
