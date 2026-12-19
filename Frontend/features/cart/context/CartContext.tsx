import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useAuthState } from "@/features/auth/context/AuthContext";
import type {
  Product,
  ProductVariant,
} from "@/features/catalog/types/product.types";
import { commerceService } from "@/services/commerce.service";
import { migrateLegacyCartItems } from "../utils/cartStorage";
import {
  calculateCartTotals,
  validatePromoCode,
  type CartLineItem,
  type CartTotals,
} from "../utils/cartMath";

interface CartStateValue {
  items: CartLineItem[];
  promoCode: string;
  totals: CartTotals;
  isDrawerOpen: boolean;
}

interface CartActionsValue {
  addItem: (
    product: Product,
    variant: ProductVariant,
    quantity?: number,
  ) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  removeItem: (variantId: string) => void;
  applyPromoCode: (code: string) => Promise<boolean>;
  clearPromoCode: () => void;
  clearCart: () => void;
  openDrawer: () => void;
  closeDrawer: () => void;
}

const CartStateContext = createContext<CartStateValue | null>(null);
const CartActionsContext = createContext<CartActionsValue | null>(null);

const LEGACY_CART_STORAGE_KEY = "veloura.cart.items";
const CART_STORAGE_PREFIX = "shopeasy.cart.items.paise.v1";
const PROMO_STORAGE_PREFIX = "shopeasy.cart.promo.v1";

function getCartStorageKey(userId?: string | null): string {
  return userId ? `${CART_STORAGE_PREFIX}.${userId}` : `${CART_STORAGE_PREFIX}.guest`;
}

function getPromoStorageKey(userId?: string | null): string {
  return userId ? `${PROMO_STORAGE_PREFIX}.${userId}` : `${PROMO_STORAGE_PREFIX}.guest`;
}

function deduplicateCartItems(list: CartLineItem[]): CartLineItem[] {
  const map = new Map<string, CartLineItem>();
  for (const item of list) {
    if (!item?.variantId) continue;
    if (!map.has(item.variantId)) {
      map.set(item.variantId, item);
    }
  }
  return Array.from(map.values());
}

function readStoredCart(userId?: string | null): CartLineItem[] {
  try {
    const raw = window.localStorage.getItem(getCartStorageKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? deduplicateCartItems(parsed as CartLineItem[]) : [];
  } catch {
    return [];
  }
}

function readStoredPromo(userId?: string | null): string {
  try {
    return window.localStorage.getItem(getPromoStorageKey(userId)) ?? "";
  } catch {
    return "";
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated, user } = useAuthState();
  const activeUserId = isAuthenticated && user?.id ? user.id : null;

  const [items, setItemsState] = useState<CartLineItem[]>(() =>
    readStoredCart(activeUserId),
  );
  const [promoCode, setPromoCodeState] = useState<string>(() =>
    readStoredPromo(activeUserId),
  );
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [cartReady, setCartReady] = useState(false);

  const itemsRef = useRef(items);
  itemsRef.current = items;
  const promoRef = useRef(promoCode);
  promoRef.current = promoCode;
  const authRef = useRef(isAuthenticated);
  authRef.current = isAuthenticated;
  const userIdRef = useRef<string | null>(activeUserId);
  userIdRef.current = activeUserId;
  const prevUserIdRef = useRef<string | null>(activeUserId);
  const mergedForUserRef = useRef<string | null>(null);

  const setItems = useCallback(
    (updater: CartLineItem[] | ((prev: CartLineItem[]) => CartLineItem[])) => {
      setItemsState((prev) => {
        const nextRaw = typeof updater === "function" ? updater(prev) : updater;
        const next = deduplicateCartItems(nextRaw);
        try {
          window.localStorage.setItem(
            getCartStorageKey(userIdRef.current),
            JSON.stringify(next),
          );
        } catch {
          // ignore storage quota errors
        }
        return next;
      });
    },
    [],
  );

  const setPromoCode = useCallback((code: string) => {
    setPromoCodeState(code);
    try {
      window.localStorage.setItem(getPromoStorageKey(userIdRef.current), code);
    } catch {
      // ignore storage quota errors
    }
  }, []);

  useEffect(() => {
    try {
      const legacyRaw = window.localStorage.getItem(LEGACY_CART_STORAGE_KEY);
      if (legacyRaw) {
        const migrated = migrateLegacyCartItems(JSON.parse(legacyRaw) as unknown);
        if (itemsRef.current.length === 0 && migrated.length > 0) {
          setItems(migrated);
        }
        window.localStorage.removeItem(LEGACY_CART_STORAGE_KEY);
      }
    } catch {
      window.localStorage.removeItem(LEGACY_CART_STORAGE_KEY);
    } finally {
      setCartReady(true);
    }
  }, [setItems]);

  // Handle user login / logout / user-switch isolation & one-time guest merge
  useEffect(() => {
    if (!cartReady) return;

    const prevUserId = prevUserIdRef.current;
    prevUserIdRef.current = activeUserId;

    // Logout: reset in-memory cart immediately and load isolated guest cart
    if (!activeUserId) {
      mergedForUserRef.current = null;
      setItemsState(readStoredCart(null));
      setPromoCodeState(readStoredPromo(null));
      return;
    }

    // Switching between two different authenticated users: load incoming user's cached cart first
    if (prevUserId && prevUserId !== activeUserId) {
      mergedForUserRef.current = null;
      setItemsState(readStoredCart(activeUserId));
      setPromoCodeState(readStoredPromo(activeUserId));
    }

    // Prevent double-merge in React StrictMode for the same user session
    if (mergedForUserRef.current === activeUserId) return;
    mergedForUserRef.current = activeUserId;

    let cancelled = false;
    const guestItems = prevUserId === null ? readStoredCart(null) : [];
    const guestPromo = prevUserId === null ? readStoredPromo(null) : "";

    const sync = async () => {
      try {
        const res =
          guestItems.length > 0 || guestPromo
            ? await commerceService.mergeCart(
                guestItems.map((i) => ({
                  variantId: i.variantId,
                  quantity: i.quantity,
                })),
                guestPromo,
              )
            : await commerceService.getCart();

        if (!cancelled) {
          setItems(res.items);
          setPromoCode(res.promoCode);
          if (guestItems.length > 0 || guestPromo) {
            window.localStorage.removeItem(getCartStorageKey(null));
            window.localStorage.removeItem(getPromoStorageKey(null));
          }
        }
      } catch {
        // Keep current user's local items if network is temporarily unavailable
        if (!cancelled) {
          setItemsState(readStoredCart(activeUserId));
          setPromoCodeState(readStoredPromo(activeUserId));
        }
      }
    };

    void sync();
    return () => {
      cancelled = true;
    };
  }, [activeUserId, cartReady, setItems, setPromoCode]);

  const addItem = useCallback(
    (product: Product, variant: ProductVariant, quantity = 1) => {
      if (variant.stock <= 0 || quantity <= 0) return;

      let targetQty = quantity;
      setItems((prev) => {
        const existingIndex = prev.findIndex((i) => i.variantId === variant.id);
        if (existingIndex === -1) {
          targetQty = Math.min(quantity, variant.stock);
          const nextItem: CartLineItem = {
            productId: product.id,
            slug: product.slug,
            name: product.name,
            artwork: product.images?.[0]?.src ?? product.artwork,
            backdrop: product.backdrop,
            variantId: variant.id,
            variantName: variant.name,
            colorHex: variant.colorHex,
            price: variant.price,
            maxStock: variant.stock,
            quantity: targetQty,
          };
          return [...prev, nextItem];
        }

        const next = [...prev];
        const current = next[existingIndex];
        targetQty = Math.min(current.quantity + quantity, variant.stock);
        next[existingIndex] = {
          ...current,
          artwork: product.images?.[0]?.src ?? current.artwork,
          quantity: targetQty,
        };
        return next;
      });

      if (authRef.current) {
        void commerceService
          .upsertCartItem(variant.id, targetQty)
          .then((res) => {
            setItems(res.items);
            setPromoCode(res.promoCode);
          })
          .catch(() => {});
      }
    },
    [setItems, setPromoCode],
  );

  const updateQuantity = useCallback(
    (variantId: string, quantity: number) => {
      setItems((prev) => {
        if (quantity <= 0) {
          return prev.filter((item) => item.variantId !== variantId);
        }
        return prev.map((item) =>
          item.variantId === variantId
            ? { ...item, quantity: Math.min(quantity, item.maxStock) }
            : item,
        );
      });

      if (authRef.current) {
        void commerceService
          .upsertCartItem(variantId, Math.max(0, quantity))
          .then((res) => {
            setItems(res.items);
            setPromoCode(res.promoCode);
          })
          .catch(() => {});
      }
    },
    [setItems, setPromoCode],
  );

  const removeItem = useCallback(
    (variantId: string) => {
      updateQuantity(variantId, 0);
    },
    [updateQuantity],
  );

  const applyPromoCode = useCallback(
    async (code: string): Promise<boolean> => {
      if (validatePromoCode(code) <= 0) return false;
      const normalized = code.trim().toUpperCase();
      setPromoCode(normalized);

      if (authRef.current) {
        try {
          const res = await commerceService.applyPromo(normalized);
          setItems(res.items);
          setPromoCode(res.promoCode);
        } catch {
          return false;
        }
      }
      return true;
    },
    [setItems, setPromoCode],
  );

  const clearPromoCode = useCallback(() => {
    setPromoCode("");
    if (authRef.current) {
      void commerceService.applyPromo("").catch(() => {});
    }
  }, [setPromoCode]);

  const clearCart = useCallback(() => {
    setItems([]);
    setPromoCode("");
  }, [setItems, setPromoCode]);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const totals = useMemo(
    () => calculateCartTotals(items, promoCode),
    [items, promoCode],
  );

  const stateValue = useMemo<CartStateValue>(
    () => ({ items, promoCode, totals, isDrawerOpen }),
    [isDrawerOpen, items, promoCode, totals],
  );

  const actionsValue = useMemo<CartActionsValue>(
    () => ({
      addItem,
      updateQuantity,
      removeItem,
      applyPromoCode,
      clearPromoCode,
      clearCart,
      openDrawer,
      closeDrawer,
    }),
    [
      addItem,
      applyPromoCode,
      clearCart,
      clearPromoCode,
      closeDrawer,
      openDrawer,
      removeItem,
      updateQuantity,
    ],
  );

  return (
    <CartStateContext.Provider value={stateValue}>
      <CartActionsContext.Provider value={actionsValue}>
        {children}
      </CartActionsContext.Provider>
    </CartStateContext.Provider>
  );
}

export function useCartState(): CartStateValue {
  const ctx = useContext(CartStateContext);
  if (!ctx) throw new Error("useCartState must be used within CartProvider");
  return ctx;
}

export function useCartActions(): CartActionsValue {
  const ctx = useContext(CartActionsContext);
  if (!ctx) throw new Error("useCartActions must be used within CartProvider");
  return ctx;
}
