import type { AdminProduct } from "@/services/admin.service";

export interface AdminAuditEntry {
  id: string;
  timestamp: string;
  action: "STOCK_UPDATE" | "RESTOCK" | "ORDER_STATUS" | "PRODUCT_TOGGLE" | "BULK_ACTION";
  target: string;
  detail: string;
}

const AUDIT_STORAGE_KEY = "shopeasy.admin.audit.v1";
const ORDER_ADJUSTED_KEY = "shopeasy.admin.orderStockAdjusted.v1";
const ORDER_REVERSED_KEY = "shopeasy.admin.orderStockReversed.v1";

export function getAuditLogs(): AdminAuditEntry[] {
  try {
    const raw = window.localStorage.getItem(AUDIT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as AdminAuditEntry[]) : [];
  } catch {
    return [];
  }
}

export function appendAuditLog(
  entry: Omit<AdminAuditEntry, "id" | "timestamp">,
): AdminAuditEntry[] {
  const next: AdminAuditEntry = {
    ...entry,
    id: `aud_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
  };
  const updated = [next, ...getAuditLogs()].slice(0, 50);
  try {
    window.localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // ignore storage quota errors
  }
  return updated;
}

function readIdSet(key: string): Set<string> {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? new Set(parsed.map(String)) : new Set();
  } catch {
    return new Set();
  }
}

function writeIdSet(key: string, set: Set<string>): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(Array.from(set)));
  } catch {
    // ignore
  }
}

export function isOrderStockAdjusted(orderId: string): boolean {
  return readIdSet(ORDER_ADJUSTED_KEY).has(orderId);
}

export function markOrderStockAdjusted(orderId: string): void {
  const set = readIdSet(ORDER_ADJUSTED_KEY);
  set.add(orderId);
  writeIdSet(ORDER_ADJUSTED_KEY, set);
}

export function isOrderStockReversed(orderId: string): boolean {
  return readIdSet(ORDER_REVERSED_KEY).has(orderId);
}

export function markOrderStockReversed(orderId: string): void {
  const set = readIdSet(ORDER_REVERSED_KEY);
  set.add(orderId);
  writeIdSet(ORDER_REVERSED_KEY, set);
}

export interface VariantAlert {
  productId: string;
  productName: string;
  slug: string;
  variantId: string;
  variantName: string;
  sku: string;
  stock: number;
}

export function computeInventoryAlerts(
  products: AdminProduct[],
  threshold = 5,
): { outOfStock: VariantAlert[]; lowStock: VariantAlert[] } {
  const outOfStock: VariantAlert[] = [];
  const lowStock: VariantAlert[] = [];

  for (const product of products) {
    if (product.isActive === false) continue;
    for (const variant of product.variants) {
      const alert: VariantAlert = {
        productId: product.id,
        productName: product.name,
        slug: product.slug,
        variantId: variant.id,
        variantName: variant.name,
        sku: variant.sku,
        stock: variant.stock,
      };
      if (variant.stock <= 0) {
        outOfStock.push(alert);
      } else if (variant.stock <= threshold) {
        lowStock.push(alert);
      }
    }
  }

  outOfStock.sort((a, b) => a.productName.localeCompare(b.productName));
  lowStock.sort((a, b) => a.stock - b.stock);
  return { outOfStock, lowStock };
}
