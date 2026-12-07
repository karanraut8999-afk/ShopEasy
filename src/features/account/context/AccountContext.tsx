import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useAuthState } from "@/features/auth/context/AuthContext";
import type { CartLineItem, CartTotals } from "@/features/cart/utils/cartMath";
import { commerceService } from "@/services/commerce.service";

export interface SavedAddress {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export type OrderStatus = "PLACED" | "SHIPPED" | "DELIVERED" | "CANCELLED";

export interface PlacedOrder {
  id: string;
  createdAt: string;
  status: OrderStatus;
  paymentMethod: "COD";
  deliveryMethod: "standard" | "express";
  shippingAddress: Omit<SavedAddress, "id" | "label" | "isDefault">;
  items: CartLineItem[];
  totals: CartTotals;
}

interface AccountStateValue {
  addresses: SavedAddress[];
  orders: PlacedOrder[];
}

interface AccountActionsValue {
  saveAddress: (address: Omit<SavedAddress, "id">) => Promise<SavedAddress>;
  updateAddress: (
    id: string,
    address: Omit<SavedAddress, "id">,
  ) => Promise<SavedAddress>;
  deleteAddress: (id: string) => Promise<void>;
  setDefaultAddress: (id: string) => Promise<void>;
  recordOrder: (payload: {
    deliveryMethod: "standard" | "express";
    shippingAddress: Omit<SavedAddress, "id" | "label" | "isDefault">;
    promoCode: string;
    paymentMethod?: "COD";
  }) => Promise<PlacedOrder>;
  cancelOrder: (id: string) => Promise<PlacedOrder>;
}

const AccountStateContext = createContext<AccountStateValue | null>(null);
const AccountActionsContext = createContext<AccountActionsValue | null>(null);

export function AccountProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuthState();
  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [orders, setOrders] = useState<PlacedOrder[]>([]);

  useEffect(() => {
    if (!isAuthenticated) {
      setAddresses([]);
      setOrders([]);
      return;
    }

    let cancelled = false;
    Promise.all([commerceService.getAddresses(), commerceService.getOrders()])
      .then(([addrRes, orderRes]) => {
        if (cancelled) return;
        setAddresses(addrRes.addresses);
        setOrders(orderRes.orders);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  const saveAddress = useCallback(
    async (input: Omit<SavedAddress, "id">): Promise<SavedAddress> => {
      const { address } = await commerceService.createAddress(input);
      setAddresses((prev) => {
        const base = address.isDefault
          ? prev.map((a) => ({ ...a, isDefault: false }))
          : prev;
        return [address, ...base];
      });
      return address;
    },
    [],
  );

  const updateAddress = useCallback(
    async (
      id: string,
      input: Omit<SavedAddress, "id">,
    ): Promise<SavedAddress> => {
      const { address } = await commerceService.updateAddress(id, input);
      setAddresses((prev) =>
        address.isDefault
          ? prev
              .map((item) => ({
                ...item,
                isDefault: item.id === id,
              }))
              .map((item) => (item.id === id ? address : item))
          : prev.map((item) => (item.id === id ? address : item)),
      );
      return address;
    },
    [],
  );

  const deleteAddress = useCallback(async (id: string) => {
    await commerceService.deleteAddress(id);
    setAddresses((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const setDefaultAddress = useCallback(async (id: string) => {
    await commerceService.setDefaultAddress(id);
    setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
  }, []);

  const recordOrder = useCallback(
    async (input: {
      deliveryMethod: "standard" | "express";
      shippingAddress: Omit<SavedAddress, "id" | "label" | "isDefault">;
      promoCode: string;
      paymentMethod?: "COD";
    }): Promise<PlacedOrder> => {
      const { order } = await commerceService.placeOrder(input);
      setOrders((prev) => [order, ...prev]);
      return order;
    },
    [],
  );

  const cancelOrder = useCallback(async (id: string): Promise<PlacedOrder> => {
    const { order } = await commerceService.cancelOrder(id);
    setOrders((prev) => prev.map((item) => (item.id === id ? order : item)));
    return order;
  }, []);

  const stateValue = useMemo<AccountStateValue>(
    () => ({ addresses, orders }),
    [addresses, orders],
  );

  const actionsValue = useMemo<AccountActionsValue>(
    () => ({
      saveAddress,
      updateAddress,
      deleteAddress,
      setDefaultAddress,
      recordOrder,
      cancelOrder,
    }),
    [
      cancelOrder,
      deleteAddress,
      recordOrder,
      saveAddress,
      updateAddress,
      setDefaultAddress,
    ],
  );

  return (
    <AccountStateContext.Provider value={stateValue}>
      <AccountActionsContext.Provider value={actionsValue}>
        {children}
      </AccountActionsContext.Provider>
    </AccountStateContext.Provider>
  );
}

export function useAccountState(): AccountStateValue {
  const ctx = useContext(AccountStateContext);
  if (!ctx)
    throw new Error("useAccountState must be used within AccountProvider");
  return ctx;
}

export function useAccountActions(): AccountActionsValue {
  const ctx = useContext(AccountActionsContext);
  if (!ctx) {
    throw new Error("useAccountActions must be used within AccountProvider");
  }
  return ctx;
}
