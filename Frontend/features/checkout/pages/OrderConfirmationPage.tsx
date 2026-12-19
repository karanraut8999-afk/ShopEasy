import { Link, useParams } from "react-router-dom";
import { CheckCircle2, Package } from "lucide-react";
import { Badge, Button } from "@/components/ui";
import { useAccountState } from "@/features/account/context/AccountContext";
import { formatCurrency } from "@/features/cart/utils/cartMath";

export function OrderConfirmationPage() {
  const { orderId } = useParams();
  const { orders } = useAccountState();
  const order = orders.find((o) => o.id === orderId) ?? orders[0];

  if (!order) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-semibold text-ink">
          Order not found
        </h1>
        <Link to="/shop" className="mt-6 inline-block">
          <Button variant="primary" >Continue Shopping</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
      <div className="rounded-3xl border border-border bg-surface p-7 shadow-xs sm:p-10 animate-fade-slide-up">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-success-soft text-success">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </span>

        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
          Thank you for your order
        </p>
        <h1 className="mt-1 font-display text-4xl font-semibold text-ink">
          Order {order.id} confirmed
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          We are preparing your studio objects for dispatch to{" "}
          <strong className="text-ink">
            {order.shippingAddress.line1}, {order.shippingAddress.city}
          </strong>
          .
        </p>

        <div className="mt-6 flex items-center justify-between rounded-xl bg-surface-muted px-4 py-3 text-xs">
          <span className="inline-flex items-center gap-2 font-medium text-ink">
            <Package className="h-4 w-4 text-accent" aria-hidden="true" />
            Delivery:{" "}
            {order.deliveryMethod === "express"
              ? "Priority Express"
              : "Standard"}
          </span>
          <Badge tone="success">{order.status}</Badge>
        </div>

        <ul className="mt-6 divide-y divide-border border-t border-border">
          {order.items.map((item) => (
            <li
              key={item.variantId}
              className="flex items-center justify-between py-3 text-sm"
            >
              <span>
                {item.name}{" "}
                <span className="text-ink-muted">
                  ({item.variantName}) × {item.quantity}
                </span>
              </span>
              <span className="font-medium tabular-nums">
                {formatCurrency(item.price * item.quantity)}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-4 flex items-center justify-between border-t border-border pt-4 text-base font-semibold">
          <span>Total Paid</span>
          <span className="tabular-nums">
            {formatCurrency(order.totals.total)}
          </span>
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link to="/account" className="flex-1">
            <Button variant="primary" fullWidth
            className="hidden h-10 cursor-pointer items-center rounded-xl bg-[#2c4a6e] px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#223a57] md:inline-flexmt-1">
              View Order History
            </Button>
          </Link>
          <Link to="/shop" className="flex-1">
            <Button variant="outline" fullWidth
            className="hidden h-10 cursor-pointer items-center rounded-xl bg-[#2c4a6e] px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#223a57] md:inline-flexmt-1">
              Continue Shopping
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default OrderConfirmationPage;
