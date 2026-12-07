import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useAuthState } from "@/features/auth/context/AuthContext";
import { commerceService } from "@/services/commerce.service";

interface WishlistStateValue {
  productIds: string[];
}

interface WishlistActionsValue {
  toggleWishlist: (productId: string) => boolean;
  isWishlisted: (productId: string) => boolean;
  clearWishlist: () => void;
}

const WishlistStateContext = createContext<WishlistStateValue | null>(null);
const WishlistActionsContext = createContext<WishlistActionsValue | null>(null);

const WISHLIST_STORAGE_KEY = "veloura.wishlist.ids";

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuthState();
  const [productIds, setProductIds] = useLocalStorage<string[]>(
    WISHLIST_STORAGE_KEY,
    [],
  );
  const authRef = useRef(isAuthenticated);
  authRef.current = isAuthenticated;

  useEffect(() => {
    if (!isAuthenticated) return;
    let cancelled = false;
    commerceService
      .getWishlist()
      .then((res) => {
        if (!cancelled) setProductIds(res.productIds);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, setProductIds]);

  const idSet = useMemo(() => new Set(productIds), [productIds]);

  const toggleWishlist = useCallback(
    (productId: string): boolean => {
      let added = false;
      setProductIds((prev) => {
        if (prev.includes(productId)) {
          added = false;
          return prev.filter((id) => id !== productId);
        }
        added = true;
        return [...prev, productId];
      });

      if (authRef.current) {
        void commerceService
          .toggleWishlist(productId)
          .then((res) => setProductIds(res.productIds))
          .catch(() => {});
      }

      return added;
    },
    [setProductIds],
  );

  const isWishlisted = useCallback(
    (productId: string) => idSet.has(productId),
    [idSet],
  );

  const clearWishlist = useCallback(() => setProductIds([]), [setProductIds]);

  const stateValue = useMemo<WishlistStateValue>(
    () => ({ productIds }),
    [productIds],
  );

  const actionsValue = useMemo<WishlistActionsValue>(
    () => ({ toggleWishlist, isWishlisted, clearWishlist }),
    [clearWishlist, isWishlisted, toggleWishlist],
  );

  return (
    <WishlistStateContext.Provider value={stateValue}>
      <WishlistActionsContext.Provider value={actionsValue}>
        {children}
      </WishlistActionsContext.Provider>
    </WishlistStateContext.Provider>
  );
}

export function useWishlistState(): WishlistStateValue {
  const ctx = useContext(WishlistStateContext);
  if (!ctx) {
    throw new Error("useWishlistState must be used within WishlistProvider");
  }
  return ctx;
}

export function useWishlistActions(): WishlistActionsValue {
  const ctx = useContext(WishlistActionsContext);
  if (!ctx) {
    throw new Error("useWishlistActions must be used within WishlistProvider");
  }
  return ctx;
}
