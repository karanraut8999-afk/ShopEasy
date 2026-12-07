import { useEffect, useState } from "react";
import { adminService, type AdminStats } from "@/services/admin.service";
import { formatCurrency } from "@/features/cart/utils/cartMath";

export function AdminDashboardPage() {
  const [data, setData] = useState<AdminStats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    adminService
      .getStats()
      .then(setData)
      .catch((err: Error) => setError(err.message));
  }, []);

  if (error) return <p className="text-sm text-danger">{error}</p>;
  if (!data)
    return <p className="text-sm text-ink-muted">Loading dashboard...</p>;

  const cards = [
    ["Products", data.stats.totalProducts],
    ["Orders", data.stats.totalOrders],
    ["Customers", data.stats.totalCustomers],
    ["Sales", formatCurrency(data.stats.totalSales)],
  ];
  return (
    <div>
      <h1 className="font-display text-3xl font-semibold">Dashboard</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([label, value]) => (
          <div
            key={String(label)}
            className="rounded-2xl border border-border bg-surface p-5"
          >
            <p className="text-xs uppercase tracking-wide text-ink-muted">
              {label}
            </p>
            <p className="mt-2 text-2xl font-semibold">{value}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-border bg-surface p-5">
          <h2 className="font-semibold">Recent Orders</h2>
          <div className="mt-3 space-y-2">
            {data.recentOrders.map((order) => (
              <div
                key={order.id}
                className="flex justify-between border-b border-border py-2 text-sm"
              >
                <span>
                  {order.id} · {order.customer.name}
                </span>
                <span>
                  {order.status} · {formatCurrency(order.total)}
                </span>
              </div>
            ))}
          </div>
        </section>
        <section className="rounded-2xl border border-border bg-surface p-5">
          <h2 className="font-semibold">Low Stock</h2>
          <div className="mt-3 space-y-2">
            {data.lowStock.map((item) => (
              <div
                key={item.variantId}
                className="flex justify-between border-b border-border py-2 text-sm"
              >
                <span>
                  {item.productName} — {item.variantName}
                </span>
                <strong className="text-danger">{item.stock} left</strong>
              </div>
            ))}
            {data.lowStock.length === 0 && (
              <p className="text-sm text-ink-muted">No low-stock items.</p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
