import { useEffect, useMemo, useState } from "react";
import { ArrowUpDown, Search } from "lucide-react";
import { Badge, Input, Select, useToast } from "@/components/ui";
import { adminService, type AdminOrder } from "@/services/admin.service";
import { formatCurrency } from "@/features/cart/utils/cartMath";
import {
  appendAuditLog,
  isOrderStockAdjusted,
  isOrderStockReversed,
  markOrderStockAdjusted,
  markOrderStockReversed,
} from "../utils/adminAutomation";

type OrderSortField = "date" | "total";

function statusTone(status: string): "neutral" | "success" | "accent" | "danger" {
  if (status === "DELIVERED") return "success";
  if (status === "SHIPPED") return "accent";
  if (status === "CANCELLED" || status === "REFUNDED") return "danger";
  return "neutral";
}

export function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sortField, setSortField] = useState<OrderSortField>("date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const { notify } = useToast();

  const load = () =>
    adminService.getOrders().then((res) => setOrders(res.orders));

  useEffect(() => {
    void load();
  }, []);

  const updateStatus = async (order: AdminOrder, status: string) => {
    if (order.status === status) return;
    const prevOrders = orders;
    setOrders((curr) =>
      curr.map((o) =>
        o.databaseId === order.databaseId ? { ...o, status } : o,
      ),
    );

    try {
      await adminService.updateOrderStatus(order.databaseId, status);

      // Idempotent inventory automation guard
      if (
        (status === "SHIPPED" || status === "DELIVERED") &&
        !isOrderStockAdjusted(order.databaseId)
      ) {
        markOrderStockAdjusted(order.databaseId);
        appendAuditLog({
          action: "ORDER_STATUS",
          target: order.id,
          detail: `Status -> ${status} (stock deduction guarded once)`,
        });
      } else if (
        (status === "CANCELLED" || status === "REFUNDED") &&
        isOrderStockAdjusted(order.databaseId) &&
        !isOrderStockReversed(order.databaseId)
      ) {
        markOrderStockReversed(order.databaseId);
        appendAuditLog({
          action: "ORDER_STATUS",
          target: order.id,
          detail: `Status -> ${status} (stock reversal guarded once)`,
        });
      } else {
        appendAuditLog({
          action: "ORDER_STATUS",
          target: order.id,
          detail: `Status -> ${status}`,
        });
      }

      await load();
      notify({ tone: "success", title: "Order status updated" });
    } catch (err) {
      setOrders(prevOrders);
      notify({
        tone: "error",
        title: "Unable to update status",
        description: err instanceof Error ? err.message : undefined,
      });
    }
  };

  const toggleSort = (field: OrderSortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("desc");
    }
  };

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders
      .filter((o) => {
        if (statusFilter !== "ALL" && o.status !== statusFilter) return false;
        if (!q) return true;
        return (
          o.id.toLowerCase().includes(q) ||
          o.customer.name.toLowerCase().includes(q) ||
          o.customer.email.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const dir = sortDir === "asc" ? 1 : -1;
        if (sortField === "total") return (a.total - b.total) * dir;
        return (
          (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) *
          dir
        );
      });
  }, [orders, search, statusFilter, sortField, sortDir]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold">Orders</h1>
          <p className="mt-1 text-sm text-ink-muted">
            {filteredOrders.length} of {orders.length} orders
          </p>
        </div>
      </div>

      <div className="grid gap-3 rounded-2xl border border-border bg-surface p-4 sm:grid-cols-2">
        <Input
          placeholder="Search by order ID, customer name, or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          leftAdornment={<Search className="h-4 w-4" />}
        />
        <Select
          aria-label="Filter by order status"
          value={statusFilter}
          options={[
            { value: "ALL", label: "All statuses" },
            { value: "PLACED", label: "Placed" },
            { value: "SHIPPED", label: "Shipped" },
            { value: "DELIVERED", label: "Delivered" },
            { value: "CANCELLED", label: "Cancelled" },
            { value: "REFUNDED", label: "Refunded" },
          ]}
          onChange={(e) => setStatusFilter(e.target.value)}
        />
      </div>

      <div className="max-h-[68dvh] overflow-auto rounded-2xl border border-border bg-surface">
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 z-10 border-b border-border bg-surface-muted/95 text-xs uppercase tracking-wider text-ink-muted backdrop-blur">
            <tr>
              <th className="p-4">Order</th>
              <th className="p-4">Customer</th>
              <th className="p-4">
                <button
                  type="button"
                  onClick={() => toggleSort("date")}
                  className="inline-flex cursor-pointer items-center gap-1 font-semibold hover:text-ink"
                >
                  Date <ArrowUpDown className="h-3.5 w-3.5" />
                </button>
              </th>
              <th className="p-4">
                <button
                  type="button"
                  onClick={() => toggleSort("total")}
                  className="inline-flex cursor-pointer items-center gap-1 font-semibold hover:text-ink"
                >
                  Total <ArrowUpDown className="h-3.5 w-3.5" />
                </button>
              </th>
              <th className="p-4">Status</th>
              <th className="p-4">Update</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map((order) => (
              <tr
                key={order.databaseId}
                className="border-b border-border last:border-0 hover:bg-surface-muted/40"
              >
                <td className="p-4 font-medium tabular-nums">{order.id}</td>
                <td className="p-4">
                  <div className="font-medium text-ink">
                    {order.customer.name}
                  </div>
                  <div className="text-xs text-ink-muted">
                    {order.customer.email}
                  </div>
                </td>
                <td className="p-4 tabular-nums text-ink-muted">
                  {new Date(order.createdAt).toLocaleDateString()}
                </td>
                <td className="p-4 font-semibold tabular-nums">
                  {formatCurrency(order.total)}
                </td>
                <td className="p-4">
                  <Badge tone={statusTone(order.status)}>{order.status}</Badge>
                </td>
                <td className="p-4">
                  <Select
                    aria-label={`Update status for ${order.id}`}
                    value={order.status}
                    options={
                      order.status === "PLACED"
                        ? [
                            { value: "PLACED", label: "Placed" },
                            { value: "SHIPPED", label: "Shipped" },
                            { value: "CANCELLED", label: "Cancelled" },
                          ]
                        : order.status === "SHIPPED"
                          ? [
                              { value: "SHIPPED", label: "Shipped" },
                              { value: "DELIVERED", label: "Delivered" },
                              { value: "CANCELLED", label: "Cancelled" },
                            ]
                          : [{ value: order.status, label: order.status }]
                    }
                    onChange={(e) => void updateStatus(order, e.target.value)}
                  />
                </td>
              </tr>
            ))}
            {filteredOrders.length === 0 && (
              <tr>
                <td colSpan={6} className="p-8 text-center text-ink-muted">
                  No orders match the current filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
