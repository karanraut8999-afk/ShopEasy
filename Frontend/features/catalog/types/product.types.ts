export type ProductCategory = "Ceramics" | "Lighting" | "Textiles" | "Objects";

export type ArtworkKind =
  | "carafe"
  | "lamp"
  | "throw"
  | "kettle"
  | "vase"
  | "tray"
  | "mug"
  | "incense"
  | "chair"
  | "journal";

export interface ProductVariant {
  id: string;
  name: string;
  colorHex: string;
  sku: string;
  /** Price in integer paise. */
  price: number;
  stock: number;
}

export interface ProductImage {
  id: string;
  src: string;
  alt: string;
  position: number;
}

export interface ProductReview {
  id: string;
  author: string;
  rating: number;
  date: string;
  title: string;
  comment: string;
  verified: boolean;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  category: ProductCategory;
  artwork: ArtworkKind;
  backdrop: string;
  images?: readonly ProductImage[];
  /** Price in integer paise. */
  price: number;
  /** Compare-at price in integer paise. */
  compareAtPrice?: number;
  badge?: "New" | "Bestseller" | "Limited";
  rating: number;
  reviewCount: number;
  description: string;
  materials: string;
  care: string;
  shippingNote: string;
  variants: readonly ProductVariant[];
  reviews: readonly ProductReview[];
  featured?: boolean;
}

export type ProductSort = "featured" | "price-asc" | "price-desc" | "rating";

export interface ProductQueryParams {
  category?: ProductCategory | "All";
  search?: string;
  sort?: ProductSort;
  inStockOnly?: boolean;
  /** Maximum price in rupees, converted to paise by the API. */
  maxPrice?: number;
  page?: number;
  pageSize?: number;
}

export interface PaginatedProducts {
  items: Product[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
