import { useCallback, useEffect, useMemo, useState } from "react";
import { Badge, Button, Input, Modal, useToast } from "@/components/ui";
import {
  adminService,
  type AdminProduct,
  type AdminStats,
} from "@/services/admin.service";
import { formatCurrency } from "@/features/cart/utils/cartMath";
import {
  appendAuditLog,
  computeInventoryAlerts,
  getAuditLogs,
  type AdminAuditEntry,
  type VariantAlert,
} from "../utils/adminAutomation";

export function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [threshold, setThreshold] = useState(5);
  const [restockTarget, setRestockTarget] = useState<VariantAlert | null>(null);
  const [restockQty, setRestockQty] = useState("15");
  const [savingRestock, setSavingRestock] = useState(false);
  const [auditLogs, setAuditLogs] = useState<AdminAuditEntry[]>(() =>
    getAuditLogs(),
  );
  const [error, setError] = useState("");
  const { notify } = useToast();

  const load = useCallback(async () => {
    try {
      const [statsRes, productsRes] = await Promise.all([
        adminService.getStats(),
        adminService.getProducts(),
      ]);
      setStats(statsRes);
      setProducts(productsRes.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load dashboard");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const { outOfStock, lowStock } = useMemo(
    () => computeInventoryAlerts(products, threshold),
    [products, threshold],
  );

  const handleRestock = async () => {
    if (!restockTarget) return;
    const qty = Number(restockQty);
    if (!Number.isInteger(qty) || qty < 0) {
      notify({ tone: "error", title: "Enter a valid non-negative quantity" });
      return;
    }

    const product = products.find((p) => p.id === restockTarget.productId);
    if (!product) return;

    setSavingRestock(true);
    try {
      const updatedVariants = product.variants.map((v) => ({
        id: v.id,
        name: v.name,
        colorHex: "#8B7355",
        sku: v.sku,
        price: v.price,
        stock: v.id === restockTarget.variantId ? qty : v.stock,
      }));

      await adminService.updateProduct(product.id, {
        slug: product.slug,
        name: product.name,
        subtitle: product.subtitle,
        categoryId: product.categoryId,
        artwork: product.artwork,
        backdrop: product.backdrop,
        price: product.price,
        compareAtPrice: product.compareAtPrice ?? null,
        badge: product.badge ?? null,
        description: product.description,
        materials: product.materials,
        care: product.care,
        shippingNote: product.shippingNote,
        featured: product.featured,
        isActive: product.isActive !== false,
        variants: updatedVariants,
      });

      const nextLogs = appendAuditLog({
        action: "RESTOCK",
        target: `${product.name} (${restockTarget.variantName})`,
        detail: `Stock set to ${qty}`,
      });
      setAuditLogs(nextLogs);
      setRestockTarget(null);
      await load();
      notify({ tone: "success", title: "Variant restocked" });
    } catch (err) {
      notify({
        tone: "error",
        title: "Restock failed",
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setSavingRestock(false);
    }
  };

  if (error) return <p className="text-sm text-danger">{error}</p>;
  if (!stats) {
    return <p className="text-sm text-ink-muted">Loading dashboard...</p>;
  }

  const activeProductsCount = products.filter((p) => p.isActive !== false).length;
  const cards = [
    {
      label: "Products",
      value: products.length || stats.stats.totalProducts,
      sub: `${activeProductsCount} active · ${outOfStock.length} out of stock`,
    },
    {
      label: "Orders",
      value: stats.stats.totalOrders,
      sub: `${stats.recentOrders.length} recent`,
    },
    {
      label: "Customers",
      value: stats.stats.totalCustomers,
      sub: "Registered accounts",
    },
    {
      label: "Sales",
      value: formatCurrency(stats.stats.totalSales),
      sub: "Gross revenue",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-semibold">Dashboard</h1>
        <div className="flex items-center gap-2 text-xs text-ink-muted">
          <span>Low-stock threshold:</span>
          <input
            type="number"
            min={1}
            max={50}
            value={threshold}
            onChange={(e) =>
              setThreshold(Math.max(1, Number(e.target.value) || 5))
            }
            className="h-8 w-16 rounded-lg border border-border bg-surface px-2 text-center font-semibold text-ink tabular-nums"
          />
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-border bg-surface p-5"
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
              {card.label}
            </p>
            <p className="mt-2 text-2xl font-semibold tabular-nums">
              {card.value}
            </p>
            <p className="mt-1 text-xs text-ink-muted">{card.sub}</p>
          </div>
        ))}
      </div>

      {/* Inventory Alerts + Recent Orders */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-border bg-surface p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Inventory Alerts</h2>
            <div className="flex items-center gap-2">
              <Badge tone="danger">{outOfStock.length} Out</Badge>
              <Badge tone="accent">{lowStock.length} Low</Badge>
            </div>
          </div>

          {outOfStock.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-danger">
                Out of Stock (0 left)
              </p>
              {outOfStock.map((item) => (
                <div
                  key={item.variantId}
                  className="flex items-center justify-between gap-2 border-b border-border py-2 text-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium">
                      {item.productName} — {item.variantName}
                    </p>
                    <p className="text-xs text-ink-muted">SKU: {item.sku}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Badge tone="danger">0 left</Badge>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setRestockTarget(item);
                        setRestockQty("15");
                      }}
                    >
                      Restock
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Low Stock (1–{threshold} left)
            </p>
            {lowStock.map((item) => (
              <div
                key={item.variantId}
                className="flex items-center justify-between gap-2 border-b border-border py-2 text-sm last:border-0"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">
                    {item.productName} — {item.variantName}
                  </p>
                  <p className="text-xs text-ink-muted">SKU: {item.sku}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <strong className="text-danger tabular-nums">
                    {item.stock} left
                  </strong>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setRestockTarget(item);
                      setRestockQty("15");
                    }}
                  >
                    Restock
                  </Button>
                </div>
              </div>
            ))}
            {outOfStock.length === 0 && lowStock.length === 0 && (
              <p className="text-sm text-ink-muted">
                All active variants are above threshold.
              </p>
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-surface p-5">
          <h2 className="font-semibold">Recent Orders</h2>
          <div className="mt-3 space-y-2">
            {stats.recentOrders.map((order) => (
              <div
                key={order.id}
                className="flex items-center justify-between border-b border-border py-2 text-sm last:border-0"
              >
                <span>
                  <span className="font-medium tabular-nums">{order.id}</span> ·{" "}
                  {order.customer.name}
                </span>
                <span className="tabular-nums">
                  {order.status} · {formatCurrency(order.total)}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Local Audit Log */}
      <section className="rounded-2xl border border-border bg-surface p-5">
        <h2 className="font-semibold">Recent Admin Audit Log</h2>
        <div className="mt-3 space-y-2">
          {auditLogs.slice(0, 8).map((entry) => (
            <div
              key={entry.id}
              className="flex flex-wrap items-center justify-between gap-2 border-b border-border py-2 text-xs last:border-0"
            >
              <div>
                <Badge tone="neutral">{entry.action}</Badge>{" "}
                <span className="ml-2 font-semibold text-ink">
                  {entry.target}
                </span>{" "}
                <span className="text-ink-muted">— {entry.detail}</span>
              </div>
              <span className="text-ink-muted tabular-nums">
                {new Date(entry.timestamp).toLocaleString()}
              </span>
            </div>
          ))}
          {auditLogs.length === 0 && (
            <p className="text-sm text-ink-muted">
              No stock or order mutations recorded yet.
            </p>
          )}
        </div>
      </section>

      {/* Restock Modal */}
      <Modal
        isOpen={Boolean(restockTarget)}
        onClose={() => setRestockTarget(null)}
        title="Restock Variant"
      >
        {restockTarget && (
          <div className="space-y-4">
            <p className="text-sm text-ink-muted">
              Set exact target stock for{" "}
              <strong className="text-ink">
                {restockTarget.productName} ({restockTarget.variantName})
              </strong>
              .
            </p>
            <Input
              label="Target Stock Quantity"
              type="number"
              min={0}
              value={restockQty}
              onChange={(e) => setRestockQty(e.target.value)}
            />
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setRestockTarget(null)}>
                Cancel
              </Button>
              <Button isLoading={savingRestock} onClick={() => void handleRestock()}>
                Save Stock
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
