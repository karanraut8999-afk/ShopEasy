import type { CartLineItem, CartTotals } from "@/features/cart/utils/cartMath";
import type {
  PlacedOrder,
  SavedAddress,
} from "@/features/account/context/AccountContext";
import { apiRequest } from "./api.client";

export interface ServerCartResponse {
  items: CartLineItem[];
  promoCode: string;
  totals: CartTotals;
}

export const commerceService = {
  getCart(): Promise<ServerCartResponse> {
    return apiRequest("/cart");
  },

  upsertCartItem(
    variantId: string,
    quantity: number,
  ): Promise<ServerCartResponse> {
    return apiRequest("/cart/items", {
      method: "PUT",
      body: { variantId, quantity },
    });
  },

  mergeCart(
    items: Array<{ variantId: string; quantity: number }>,
    promoCode: string,
  ): Promise<ServerCartResponse> {
    return apiRequest("/cart/merge", {
      method: "POST",
      body: { items, promoCode },
    });
  },

  applyPromo(code: string): Promise<ServerCartResponse> {
    return apiRequest("/cart/promo", {
      method: "POST",
      body: { code },
    });
  },

  getWishlist(): Promise<{ productIds: string[] }> {
    return apiRequest("/wishlist");
  },

  toggleWishlist(
    productId: string,
  ): Promise<{ wishlisted: boolean; productIds: string[] }> {
    return apiRequest(`/wishlist/${encodeURIComponent(productId)}`, {
      method: "POST",
    });
  },

  getAddresses(): Promise<{ addresses: SavedAddress[] }> {
    return apiRequest("/account/addresses");
  },

  createAddress(
    address: Omit<SavedAddress, "id">,
  ): Promise<{ address: SavedAddress }> {
    return apiRequest("/account/addresses", {
      method: "POST",
      body: address,
    });
  },

  updateAddress(
    id: string,
    address: Omit<SavedAddress, "id">,
  ): Promise<{ address: SavedAddress }> {
    return apiRequest(`/account/addresses/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: address,
    });
  },

  setDefaultAddress(id: string): Promise<{ updated: boolean }> {
    return apiRequest(`/account/addresses/${encodeURIComponent(id)}/default`, {
      method: "PATCH",
    });
  },

  deleteAddress(id: string): Promise<{ deleted: boolean }> {
    return apiRequest(`/account/addresses/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  },

  getOrders(): Promise<{ orders: PlacedOrder[] }> {
    return apiRequest("/account/orders");
  },

  cancelOrder(id: string): Promise<{ order: PlacedOrder }> {
    return apiRequest(`/account/orders/${encodeURIComponent(id)}/cancel`, {
      method: "POST",
    });
  },

  placeOrder(payload: {
    deliveryMethod: "standard" | "express";
    shippingAddress: Omit<SavedAddress, "id" | "label" | "isDefault">;
    promoCode: string;
    paymentMethod?: "COD";
  }): Promise<{ order: PlacedOrder }> {
    return apiRequest("/account/orders", {
      method: "POST",
      body: payload,
    });
  },
};
