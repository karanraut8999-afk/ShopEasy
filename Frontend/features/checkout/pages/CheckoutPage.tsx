import { useCallback, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Check,
  CreditCard,
  Lock,
  MapPin,
  Truck,
} from "lucide-react";
import { Badge, Button, Input, Select, useToast } from "@/components/ui";
import { useForm, type FormValidators } from "@/hooks";
import {
  useAccountActions,
  useAccountState,
} from "@/features/account/context/AccountContext";
import { useAuthState } from "@/features/auth/context/AuthContext";
import {
  useCartActions,
  useCartState,
} from "@/features/cart/context/CartContext";
import {
  calculateCartTotals,
  EXPRESS_SHIPPING_FEE_PAISE,
  STANDARD_SHIPPING_FEE_PAISE,
  formatCurrency,
} from "@/features/cart/utils/cartMath";
import { ProductVisual } from "@/features/catalog/components/ProductVisual";
import type { ArtworkKind } from "@/features/catalog/types/product.types";
import { cn } from "@/utils/cn";
import {
  composeValidators,
  phone,
  postalCode,
  required,
} from "@/utils/validators";

interface ShippingValues {
  fullName: string;
  phone: string;
  line1: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

const SHIPPING_VALIDATORS: FormValidators<ShippingValues> = {
  fullName: required("Recipient full name is required"),
  phone: composeValidators(required("Phone number is required"), phone()),
  line1: required("Street address is required"),
  city: required("City is required"),
  state: required("State / Region is required"),
  postalCode: composeValidators(
    required("Postal code is required"),
    postalCode(),
  ),
  country: required("Country is required"),
};

const COUNTRY_OPTIONS = [
  { value: "United States", label: "United States" },
  { value: "Canada", label: "Canada" },
  { value: "United Kingdom", label: "United Kingdom" },
  { value: "India", label: "India" },
] as const;

type CheckoutStep = 1 | 2 | 3;

export function CheckoutPage() {
  const navigate = useNavigate();
  const { user } = useAuthState();
  const { items, promoCode } = useCartState();
  const { clearCart } = useCartActions();
  const { addresses } = useAccountState();
  const { recordOrder } = useAccountActions();
  const { notify } = useToast();

  const defaultAddr = addresses.find((a) => a.isDefault) ?? addresses[0];

  const [step, setStep] = useState<CheckoutStep>(1);
  const [deliveryMethod, setDeliveryMethod] = useState<"standard" | "express">(
    "standard",
  );
  const [isPlacing, setIsPlacing] = useState(false);

  const initialShipping: ShippingValues = useMemo(
    () => ({
      fullName: defaultAddr?.fullName ?? user?.name ?? "",
      phone: defaultAddr?.phone ?? "",
      line1: defaultAddr?.line1 ?? "",
      city: defaultAddr?.city ?? "",
      state: defaultAddr?.state ?? "",
      postalCode: defaultAddr?.postalCode ?? "",
      country: defaultAddr?.country ?? "United States",
    }),
    [defaultAddr, user?.name],
  );

  const handleContinueToDelivery = useCallback(() => {
    setStep(2);
  }, []);

  const {
    values,
    errors,
    handlers,
    setFieldValue,
    handleSubmit: submitShipping,
  } = useForm<ShippingValues>({
    initialValues: initialShipping,
    validators: SHIPPING_VALIDATORS,
    onSubmit: handleContinueToDelivery,
  });

  const liveTotals = useMemo(() => {
    const shippingOverride =
      deliveryMethod === "express" ? EXPRESS_SHIPPING_FEE_PAISE : undefined;
    return calculateCartTotals(items, promoCode, shippingOverride);
  }, [deliveryMethod, items, promoCode]);

  const applySavedAddress = useCallback(
    (id: string) => {
      const found = addresses.find((a) => a.id === id);
      if (!found) return;
      setFieldValue("fullName", found.fullName);
      setFieldValue("phone", found.phone);
      setFieldValue("line1", found.line1);
      setFieldValue("city", found.city);
      setFieldValue("state", found.state);
      setFieldValue("postalCode", found.postalCode);
      setFieldValue("country", found.country);
    },
    [addresses, setFieldValue],
  );

  const handlePlaceOrder = async () => {
    if (isPlacing || items.length === 0) return;
    setIsPlacing(true);
    try {
      const order = await recordOrder({
        deliveryMethod,
        shippingAddress: values,
        promoCode,
        paymentMethod: "COD",
      });
      clearCart();
      notify({
        tone: "success",
        title: "Order confirmed",
        description: `Order ${order.id} has been placed.`,
      });
      navigate(`/order-confirmation/${order.id}`, { replace: true });
    } catch (err) {
      notify({
        tone: "error",
        title: "Unable to place order",
        description:
          err instanceof Error
            ? err.message
            : "Please review your bag and try again.",
      });
    } finally {
      setIsPlacing(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-semibold text-ink">
          Your bag is empty
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Add an object from the studio catalog before checking out.
        </p>
        <Link to="/shop" className="mt-6 inline-block">
          <Button variant="primary">Browse Catalog</Button>
        </Link>
      </div>
    );
  }

  const stepLabels = [
    { num: 1 as const, label: "Shipping", icon: MapPin },
    { num: 2 as const, label: "Delivery", icon: Truck },
    { num: 3 as const, label: "Payment", icon: CreditCard },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <Link
        to="/cart"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Back to bag
      </Link>

      <h1 className="mt-3 font-display text-4xl font-semibold text-ink">
        Checkout
      </h1>

      {/* Stepper */}
      <ol className="mt-6 flex flex-wrap items-center gap-3 border-b border-border pb-5">
        {stepLabels.map(({ num, label, icon: Icon }) => {
          const isDone = step > num;
          const isCurrent = step === num;
          return (
            <li key={num} className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={num > step}
                onClick={() => num < step && setStep(num)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
                  isCurrent && "border-ink bg-ink text-canvas",
                  isDone &&
                    "border-success/30 bg-success-soft text-success cursor-pointer",
                  !isCurrent &&
                    !isDone &&
                    "border-border bg-surface text-ink-muted",
                )}
              >
                {isDone ? (
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>
                  {num}. {label}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Left: Step Forms */}
        <div className="lg:col-span-7">
          {step === 1 && (
            <div className="rounded-2xl border border-border bg-surface p-6 animate-fade-slide-up">
              <h2 className="font-display text-2xl font-semibold text-ink">
                Shipping Address
              </h2>

              {addresses.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {addresses.map((addr) => (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => applySavedAddress(addr.id)}
                      className="rounded-lg border border-border bg-canvas px-3 py-1.5 text-xs font-medium text-ink hover:border-ink cursor-pointer"
                    >
                      Use {addr.label} ({addr.city})
                    </button>
                  ))}
                </div>
              )}

              <form
                onSubmit={submitShipping}
                noValidate
                className="mt-5 grid gap-4 sm:grid-cols-2"
              >
                <Input
                  label="Full name"
                  required
                  value={values.fullName}
                  error={errors.fullName}
                  onChange={handlers.fullName.onChange}
                  onBlur={handlers.fullName.onBlur}
                />
                <Input
                  label="Phone number"
                  required
                  value={values.phone}
                  error={errors.phone}
                  onChange={handlers.phone.onChange}
                  onBlur={handlers.phone.onBlur}
                />
                <Input
                  label="Street address"
                  required
                  value={values.line1}
                  error={errors.line1}
                  onChange={handlers.line1.onChange}
                  onBlur={handlers.line1.onBlur}
                  containerClassName="sm:col-span-2"
                />
                <Input
                  label="City"
                  required
                  value={values.city}
                  error={errors.city}
                  onChange={handlers.city.onChange}
                  onBlur={handlers.city.onBlur}
                />
                <Input
                  label="State / Province"
                  required
                  value={values.state}
                  error={errors.state}
                  onChange={handlers.state.onChange}
                  onBlur={handlers.state.onBlur}
                />
                <Input
                  label="Postal / ZIP code"
                  required
                  value={values.postalCode}
                  error={errors.postalCode}
                  onChange={handlers.postalCode.onChange}
                  onBlur={handlers.postalCode.onBlur}
                />
                <Select
                  label="Country"
                  required
                  options={COUNTRY_OPTIONS}
                  value={values.country}
                  onChange={(e) => setFieldValue("country", e.target.value)}
                />

                <div className="pt-2 sm:col-span-2">
                  <Button type="submit" variant="primary" size="lg" fullWidth 
                  className="hidden h-10 cursor-pointer items-center rounded-xl bg-[#2c4a6e] px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#223a57] md:inline-flexmt-1">
                    Continue to Delivery
                  </Button>
                </div>
              </form>
            </div>
          )}

          {step === 2 && (
            <div className="rounded-2xl border border-border bg-surface p-6 animate-fade-slide-up">
              <h2 className="font-display text-2xl font-semibold text-ink">
                Delivery Method
              </h2>
              <p className="mt-1 text-xs text-ink-muted">
                Shipping to {values.line1}, {values.city}
              </p>

              <div className="mt-5 space-y-3">
                <button
                  type="button"
                  onClick={() => setDeliveryMethod("standard")}
                  className={cn(
                    "flex w-full items-center justify-between rounded-xl border p-4 text-left transition-colors cursor-pointer",
                    deliveryMethod === "standard"
                      ? "border-ink bg-canvas"
                      : "border-border hover:border-border-strong",
                  )}
                >
                  <div>
                    <p className="text-sm font-semibold text-ink">
                      Standard Carbon-Neutral Courier
                    </p>
                    <p className="text-xs text-ink-muted">3–5 business days</p>
                  </div>
                  <Badge tone="neutral">
                    {calculateCartTotals(items, promoCode).shipping === 0
                      ? "Free"
                      : formatCurrency(STANDARD_SHIPPING_FEE_PAISE)}
                  </Badge>
                </button>

                <button
                  type="button"
                  onClick={() => setDeliveryMethod("express")}
                  className={cn(
                    "flex w-full items-center justify-between rounded-xl border p-4 text-left transition-colors cursor-pointer",
                    deliveryMethod === "express"
                      ? "border-ink bg-canvas"
                      : "border-border hover:border-border-strong",
                  )}
                >
                  <div>
                    <p className="text-sm font-semibold text-ink">
                      Atelier Priority Express
                    </p>
                    <p className="text-xs text-ink-muted">
                      1–2 business days with signature protection
                    </p>
                  </div>
                  <Badge tone="accent">
                    {formatCurrency(EXPRESS_SHIPPING_FEE_PAISE)}
                  </Badge>
                </button>
              </div>

              <div className="mt-6 flex gap-3">
                <Button variant="outline" onClick={() => setStep(1)}>
                  Back
                </Button>
                <Button
                  variant="primary"
                  size="lg"
                  fullWidth
                  onClick={() => setStep(3)}
                  className="hidden h-10 cursor-pointer items-center rounded-xl bg-[#2c4a6e] px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#223a57] md:inline-flexmt-1"
                >
                  Continue to Payment
                </Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="rounded-2xl border border-border bg-surface p-6 animate-fade-slide-up">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-semibold text-ink">
                  Payment Method
                </h2>
                <span className="inline-flex items-center gap-1 text-xs text-success">
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  Secure order
                </span>
              </div>

              <div className="mt-5 rounded-xl border border-border bg-canvas p-5">
                <p className="text-sm font-semibold text-ink">
                  Cash on Delivery
                </p>
                <p className="mt-1 text-xs text-ink-muted">
                  Pay with cash when your order is delivered.
                </p>
              </div>

              <div className="mt-6 flex gap-3">
                <Button variant="outline" onClick={() => setStep(2)}>
                  Back
                </Button>
                <Button
                  variant="primary"
                  size="lg"
                  fullWidth
                  isLoading={isPlacing}
                  loadingText="Placing order..."
                  onClick={handlePlaceOrder}
                  className="hidden h-10 cursor-pointer items-center rounded-xl bg-[#2c4a6e] px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#223a57] md:inline-flexmt-1"
                >
                  Place Order – Cash on Delivery ·{" "}
                  {formatCurrency(liveTotals.total)}
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Right: Sticky Summary */}
        <aside className="lg:col-span-5">
          <div className="sticky top-28 rounded-2xl border border-border bg-surface p-6">
            <h2 className="font-display text-2xl font-semibold text-ink">
              In Your Bag ({liveTotals.itemCount})
            </h2>

            <ul className="mt-4 max-h-72 divide-y divide-border overflow-y-auto pr-1">
              {items.map((item) => (
                <li
                  key={item.variantId}
                  className="flex items-center gap-3 py-3"
                >
                  <div className="h-14 w-12 shrink-0 overflow-hidden rounded-lg border border-border">
                    <ProductVisual
                      artwork={item.artwork as ArtworkKind}
                      accentHex={item.colorHex}
                      backdrop={item.backdrop}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink">
                      {item.name}
                    </p>
                    <p className="text-xs text-ink-muted">
                      {item.variantName} × {item.quantity}
                    </p>
                  </div>
                  <span className="text-sm font-medium tabular-nums text-ink">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-muted">Subtotal</dt>
                <dd className="tabular-nums">
                  {formatCurrency(liveTotals.subtotal)}
                </dd>
              </div>
              {liveTotals.discount > 0 && (
                <div className="flex justify-between text-success">
                  <dt>Discount ({promoCode})</dt>
                  <dd className="tabular-nums">
                    -{formatCurrency(liveTotals.discount)}
                  </dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-ink-muted">Shipping</dt>
                <dd className="tabular-nums">
                  {liveTotals.shipping === 0
                    ? "Complimentary"
                    : formatCurrency(liveTotals.shipping)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-border pt-3 text-base font-semibold">
                <dt>Total</dt>
                <dd className="tabular-nums">
                  {formatCurrency(liveTotals.total)}
                </dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default CheckoutPage;
