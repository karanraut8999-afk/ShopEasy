import { useEffect, useState } from "react";
import { Select, useToast } from "@/components/ui";
import { adminService, type AdminOrder } from "@/services/admin.service";
import { formatCurrency } from "@/features/cart/utils/cartMath";

export function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const { notify } = useToast();
  const load = () =>
    adminService.getOrders().then((res) => setOrders(res.orders));
  useEffect(() => {
    void load();
  }, []);

  const updateStatus = async (order: AdminOrder, status: string) => {
    try {
      await adminService.updateOrderStatus(order.databaseId, status);
      await load();
      notify({ tone: "success", title: "Order status updated" });
    } catch (err) {
      notify({
        tone: "error",
        title: "Unable to update status",
        description: err instanceof Error ? err.message : undefined,
      });
    }
  };

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold">Orders</h1>
      <div className="mt-6 overflow-x-auto rounded-2xl border border-border bg-surface">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border text-ink-muted">
              <th className="p-4">Order</th>
              <th className="p-4">Customer</th>
              <th className="p-4">Date</th>
              <th className="p-4">Total</th>
              <th className="p-4">Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr
                key={order.databaseId}
                className="border-b border-border last:border-0"
              >
                <td className="p-4">{order.id}</td>
                <td className="p-4">
                  {order.customer.name}
                  <div className="text-xs text-ink-muted">
                    {order.customer.email}
                  </div>
                </td>
                <td className="p-4">
                  {new Date(order.createdAt).toLocaleDateString()}
                </td>
                <td className="p-4">{formatCurrency(order.total)}</td>
                <td className="p-4">
                  <Select
                    label=""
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
                            ]
                          : [{ value: order.status, label: order.status }]
                    }
                    onChange={(e) => void updateStatus(order, e.target.value)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
