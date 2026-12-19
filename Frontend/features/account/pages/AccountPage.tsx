import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { MapPin, Package, Plus, Trash2, User } from "lucide-react";
import {
  Badge,
  Button,
  Input,
  Modal,
  Tabs,
  useToast,
  type TabItem,
} from "@/components/ui";
import { useForm, type FormValidators } from "@/hooks";
import {
  useAuthActions,
  useAuthState,
} from "@/features/auth/context/AuthContext";
import { formatCurrency } from "@/features/cart/utils/cartMath";
import { email, postalCode, required } from "@/utils/validators";
import { useAccountActions, useAccountState } from "../context/AccountContext";

type AccountTab = "profile" | "addresses" | "orders";

interface ProfileValues {
  name: string;
  email: string;
}

interface AddressValues {
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

const PROFILE_VALIDATORS: FormValidators<ProfileValues> = {
  name: required("Full name is required"),
  email: email("Enter a valid email address"),
};

const ADDRESS_VALIDATORS: FormValidators<AddressValues> = {
  label: required("Address label is required"),
  fullName: required("Full name is required"),
  phone: required("Phone is required"),
  line1: required("Street address is required"),
  city: required("City is required"),
  state: required("State is required"),
  postalCode: postalCode(),
  country: required("Country is required"),
};

export function AccountPage() {
  const { user } = useAuthState();
  const { updateUserProfile, logout } = useAuthActions();
  const { addresses, orders } = useAccountState();
  const {
    saveAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
    cancelOrder,
  } = useAccountActions();
  const { notify } = useToast();

  const [activeTab, setActiveTab] = useState<AccountTab>("profile");
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);

  const tabs: readonly TabItem<AccountTab>[] = [
    { id: "profile", label: "Profile", icon: <User className="h-4 w-4" /> },
    {
      id: "addresses",
      label: "Addresses",
      badge: addresses.length,
      icon: <MapPin className="h-4 w-4" />,
    },
    {
      id: "orders",
      label: "Orders",
      badge: orders.length,
      icon: <Package className="h-4 w-4" />,
    },
  ];

  const handleSaveProfile = useCallback(
    async (values: ProfileValues) => {
      try {
        await updateUserProfile({
          name: values.name.trim(),
          email: values.email.trim(),
        });
        notify({ tone: "success", title: "Profile updated" });
      } catch (err) {
        notify({
          tone: "error",
          title: "Update failed",
          description: err instanceof Error ? err.message : undefined,
        });
      }
    },
    [notify, updateUserProfile],
  );

  const profileForm = useForm<ProfileValues>({
    initialValues: {
      name: user?.name ?? "",
      email: user?.email ?? "",
    },
    validators: PROFILE_VALIDATORS,
    onSubmit: handleSaveProfile,
  });

  const handleCreateAddress = useCallback(
    async (values: AddressValues) => {
      if (editingAddressId) {
        await updateAddress(editingAddressId, {
          ...values,
          isDefault:
            addresses.find((address) => address.id === editingAddressId)
              ?.isDefault ?? false,
        });
      } else {
        await saveAddress({ ...values, isDefault: addresses.length === 0 });
      }
      setAddressModalOpen(false);
      setEditingAddressId(null);
      notify({ tone: "success", title: "Address saved" });
    },
    [addresses, editingAddressId, notify, saveAddress, updateAddress],
  );

  const addressForm = useForm<AddressValues>({
    initialValues: {
      label: "Studio",
      fullName: user?.name ?? "",
      phone: "",
      line1: "",
      city: "",
      state: "",
      postalCode: "",
      country: "United States",
    },
    validators: ADDRESS_VALIDATORS,
    onSubmit: handleCreateAddress,
  });

  const openAddressEditor = useCallback(
    (address: (typeof addresses)[number]) => {
      setEditingAddressId(address.id);
      addressForm.setFieldValue("label", address.label);
      addressForm.setFieldValue("fullName", address.fullName);
      addressForm.setFieldValue("phone", address.phone);
      addressForm.setFieldValue("line1", address.line1);
      addressForm.setFieldValue("city", address.city);
      addressForm.setFieldValue("state", address.state);
      addressForm.setFieldValue("postalCode", address.postalCode);
      addressForm.setFieldValue("country", address.country);
      setAddressModalOpen(true);
    },
    [addressForm.setFieldValue],
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            {user?.tier ?? "Atelier Member"}
          </p>
          <h1 className="mt-1 font-display text-4xl font-semibold text-ink">
            {user?.name}
          </h1>
          <p className="text-sm text-ink-muted">{user?.email}</p>
        </div>

        <Button variant="outline" size="sm" onClick={logout}>
          Sign out
        </Button>
      </div>

      <Tabs
        items={tabs}
        activeId={activeTab}
        onChange={setActiveTab}
        className="mt-8"
      />

      <div className="mt-8">
        {activeTab === "profile" && (
          <div className="max-w-lg rounded-2xl border border-border bg-surface p-6">
            <h2 className="font-display text-2xl font-semibold text-ink">
              Personal Details
            </h2>
            <form
              onSubmit={profileForm.handleSubmit}
              noValidate
              className="mt-5 flex flex-col gap-4"
            >
              <Input
                label="Full name"
                value={profileForm.values.name}
                error={profileForm.errors.name}
                onChange={profileForm.handlers.name.onChange}
                onBlur={profileForm.handlers.name.onBlur}
              />
              <Input
                label="Email address"
                type="email"
                value={profileForm.values.email}
                error={profileForm.errors.email}
                onChange={profileForm.handlers.email.onChange}
                onBlur={profileForm.handlers.email.onBlur}
              />
              <Button
                type="submit"
                variant="primary"
                isLoading={profileForm.isSubmitting}
                className="hidden h-10 cursor-pointer items-center rounded-xl bg-[#2c4a6e] px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#223a57] md:inline-flexmt-1"
              >
                Save Changes
              </Button>
            </form>
          </div>
        )}

        {activeTab === "addresses" && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Plus className="h-4 w-4" />}
                onClick={() => {
                  setEditingAddressId(null);
                  setAddressModalOpen(true);
                }}
              >
                Add Address
              </Button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {addresses.map((addr) => (
                <div
                  key={addr.id}
                  className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-ink">
                        {addr.label}
                      </span>
                      {addr.isDefault && <Badge tone="accent">Default</Badge>}
                    </div>
                    <p className="mt-2 text-sm text-ink">{addr.fullName}</p>
                    <p className="text-xs text-ink-muted">{addr.line1}</p>
                    <p className="text-xs text-ink-muted">
                      {addr.city}, {addr.state} {addr.postalCode}
                    </p>
                    <p className="text-xs text-ink-muted">{addr.country}</p>
                  </div>

                  <div className="mt-4 flex items-center gap-3 border-t border-border pt-3 text-xs">
                    <button
                      type="button"
                      onClick={() => openAddressEditor(addr)}
                      className="font-medium text-ink hover:underline cursor-pointer"
                    >
                      Edit
                    </button>
                    {!addr.isDefault && (
                      <button
                        type="button"
                        onClick={() => setDefaultAddress(addr.id)}
                        className="font-medium text-ink hover:underline cursor-pointer"
                      >
                        Set as default
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => deleteAddress(addr.id)}
                      className="ml-auto inline-flex items-center gap-1 text-ink-muted hover:text-danger cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "orders" && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="rounded-2xl border border-border bg-surface px-6 py-14 text-center">
                <h2 className="font-display text-2xl font-semibold text-ink">
                  No orders yet
                </h2>
                <p className="mt-1.5 text-sm text-ink-muted">
                  Orders placed during checkout will appear here with live
                  status tracking.
                </p>
                <Link to="/shop" className="mt-5 inline-block">
                  <Button variant="primary">Explore Catalog</Button>
                </Link>
              </div>
            ) : (
              orders.map((order) => (
                <article
                  key={order.id}
                  className="rounded-2xl border border-border bg-surface p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                    <div>
                      <p className="text-sm font-semibold text-ink">
                        Order {order.id}
                      </p>
                      <p className="text-xs text-ink-muted">
                        Placed {new Date(order.createdAt).toLocaleDateString()}{" "}
                        · {order.totals.itemCount} items
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge tone="success">{order.status}</Badge>
                      <span className="font-semibold tabular-nums text-ink">
                        {formatCurrency(order.totals.total)}
                      </span>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs text-ink-muted">
                    {order.items.map((item) => (
                      <span
                        key={item.variantId}
                        className="rounded-lg bg-surface-muted px-2.5 py-1"
                      >
                        {item.name} × {item.quantity}
                      </span>
                    ))}
                  </div>
                  {order.status === "PLACED" && (
                    <div className="mt-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={async () => {
                          if (!window.confirm(`Cancel order ${order.id}?`))
                            return;
                          try {
                            await cancelOrder(order.id);
                            notify({
                              tone: "success",
                              title: "Order cancelled",
                            });
                          } catch (err) {
                            notify({
                              tone: "error",
                              title: "Unable to cancel order",
                              description:
                                err instanceof Error ? err.message : undefined,
                            });
                          }
                        }}
                      >
                        Cancel Order
                      </Button>
                    </div>
                  )}
                </article>
              ))
            )}
          </div>
        )}
      </div>

      <Modal
        isOpen={addressModalOpen}
        onClose={() => {
          setAddressModalOpen(false);
          setEditingAddressId(null);
        }}
        title={
          editingAddressId ? "Edit Shipping Address" : "Add Shipping Address"
        }
      >
        <form
          onSubmit={addressForm.handleSubmit}
          noValidate
          className="grid gap-3.5 sm:grid-cols-2"
        >
          <Input
            label="Label"
            value={addressForm.values.label}
            error={addressForm.errors.label}
            onChange={addressForm.handlers.label.onChange}
            onBlur={addressForm.handlers.label.onBlur}
          />
          <Input
            label="Full name"
            value={addressForm.values.fullName}
            error={addressForm.errors.fullName}
            onChange={addressForm.handlers.fullName.onChange}
            onBlur={addressForm.handlers.fullName.onBlur}
          />
          <Input
            label="Phone"
            value={addressForm.values.phone}
            error={addressForm.errors.phone}
            onChange={addressForm.handlers.phone.onChange}
            onBlur={addressForm.handlers.phone.onBlur}
          />
          <Input
            label="Postal code"
            value={addressForm.values.postalCode}
            error={addressForm.errors.postalCode}
            onChange={addressForm.handlers.postalCode.onChange}
            onBlur={addressForm.handlers.postalCode.onBlur}
          />
          <Input
            label="Street address"
            value={addressForm.values.line1}
            error={addressForm.errors.line1}
            onChange={addressForm.handlers.line1.onChange}
            onBlur={addressForm.handlers.line1.onBlur}
            containerClassName="sm:col-span-2"
          />
          <Input
            label="City"
            value={addressForm.values.city}
            error={addressForm.errors.city}
            onChange={addressForm.handlers.city.onChange}
            onBlur={addressForm.handlers.city.onBlur}
          />
          <Input
            label="State"
            value={addressForm.values.state}
            error={addressForm.errors.state}
            onChange={addressForm.handlers.state.onChange}
            onBlur={addressForm.handlers.state.onBlur}
          />
          <div className="pt-2 sm:col-span-2">
            <Button type="submit" variant="primary" fullWidth>
              Save Address
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default AccountPage;
