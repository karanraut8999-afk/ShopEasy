import { apiRequest } from "./api.client";

export interface AdminCategory {
  id: string;
  name: string;
  slug: string;
  productCount: number;
}

export interface AdminStats {
  stats: {
    totalProducts: number;
    totalOrders: number;
    totalCustomers: number;
    totalSales: number;
  };
  lowStock: Array<{
    productId: string;
    productName: string;
    slug: string;
    variantId: string;
    variantName: string;
    stock: number;
  }>;
  recentOrders: Array<{
    id: string;
    createdAt: string;
    status: string;
    total: number;
    customer: { name: string; email: string };
  }>;
}

export interface AdminOrder {
  id: string;
  databaseId: string;
  createdAt: string;
  status: string;
  total: number;
  paymentMethod: string;
  customer: { id: string; name: string; email: string };
  shippingAddress: Record<string, string>;
  items: Array<Record<string, string | number>>;
}

export interface AdminProduct {
  id: string;
  slug: string;
  name: string;
  category: string;
  categoryId: string;
  subtitle: string;
  artwork: string;
  backdrop: string;
  images?: Array<{
    id: string;
    src: string;
    alt: string;
    position: number;
  }>;
  price: number;
  compareAtPrice?: number;
  badge?: string;
  description: string;
  materials: string;
  care: string;
  shippingNote: string;
  featured: boolean;
  isActive?: boolean;
  variants: Array<{
    id: string;
    name: string;
    sku: string;
    price: number;
    stock: number;
  }>;
}

export const adminService = {
  getStats: () => apiRequest<AdminStats>("/admin/stats"),
  getOrders: () => apiRequest<{ orders: AdminOrder[] }>("/admin/orders"),
  updateOrderStatus: (id: string, status: string) =>
    apiRequest<{ order: { id: string; status: string } }>(
      `/admin/orders/${encodeURIComponent(id)}/status`,
      { method: "PATCH", body: { status } },
    ),
  getCategories: () =>
    apiRequest<{ categories: AdminCategory[] }>("/categories"),
  createCategory: (name: string, slug?: string) =>
    apiRequest<{ category: AdminCategory }>("/categories", {
      method: "POST",
      body: { name, slug },
    }),
  updateCategory: (id: string, name: string, slug?: string) =>
    apiRequest<{ category: AdminCategory }>(
      `/categories/${encodeURIComponent(id)}`,
      {
        method: "PUT",
        body: { name, slug },
      },
    ),
  deleteCategory: (id: string) =>
    apiRequest<{ deleted: boolean }>(`/categories/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),
  getProducts: () => apiRequest<{ items: AdminProduct[] }>("/admin/products"),
  createProduct: (product: Record<string, unknown>) =>
    apiRequest<{ id: string }>("/products", {
      method: "POST",
      body: product,
    }),
  updateProduct: (id: string, product: Record<string, unknown>) =>
    apiRequest<{ id: string }>(`/products/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: product,
    }),
  deactivateProduct: (id: string) =>
    apiRequest<{ deleted: boolean }>(`/products/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),
};
