import { useEffect, useState } from "react";
import { Badge, Button, Input, Modal, Select, useToast } from "@/components/ui";
import {
  adminService,
  type AdminCategory,
  type AdminProduct,
} from "@/services/admin.service";
import {
  formatCurrency,
  PAISE_PER_RUPEE,
  rupeesToPaise,
} from "@/features/cart/utils/cartMath";

interface ProductForm {
  name: string;
  slug: string;
  subtitle: string;
  categoryId: string;
  price: string;
  stock: string;
  isActive: boolean;
}

const emptyForm: ProductForm = {
  name: "",
  slug: "",
  subtitle: "",
  categoryId: "",
  price: "",
  stock: "0",
  isActive: true,
};

export function AdminProductsPage() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminProduct | null>(null);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const { notify } = useToast();

  const load = async () => {
    const [productRes, categoryRes] = await Promise.all([
      adminService.getProducts(),
      adminService.getCategories(),
    ]);
    setProducts(productRes.items);
    setCategories(categoryRes.categories);
  };

  useEffect(() => {
    void load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm, categoryId: categories[0]?.id ?? "" });
    setModalOpen(true);
  };

  const openEdit = (product: AdminProduct) => {
    const stock = product.variants.reduce(
      (sum, variant) => sum + variant.stock,
      0,
    );
    setEditing(product);
    setForm({
      name: product.name,
      slug: product.slug,
      subtitle: product.subtitle,
      categoryId: product.categoryId,
      price: String(product.price / PAISE_PER_RUPEE),
      stock: String(stock),
      isActive: product.isActive !== false,
    });
    setModalOpen(true);
  };

  const save = async () => {
    const priceRupees = Number(form.price);
    const price = Number.isFinite(priceRupees)
      ? rupeesToPaise(priceRupees)
      : Number.NaN;
    const stock = Number(form.stock);
    if (
      !form.name.trim() ||
      !form.slug.trim() ||
      !form.categoryId ||
      !Number.isSafeInteger(price) ||
      stock < 0
    ) {
      notify({ tone: "error", title: "Please enter valid product details" });
      return;
    }

    try {
      const variant = editing?.variants[0];
      const payload = {
        slug: form.slug.trim(),
        name: form.name.trim(),
        subtitle: form.subtitle.trim() || form.name.trim(),
        categoryId: form.categoryId,
        artwork: editing?.artwork ?? "vase",
        backdrop: editing?.backdrop ?? "warm",
        price,
        compareAtPrice: editing?.compareAtPrice ?? null,
        badge: editing?.badge ?? null,
        description: editing?.description ?? "ShopEasy product.",
        materials: editing?.materials ?? "Product material",
        care: editing?.care ?? "Follow care instructions.",
        shippingNote: editing?.shippingNote ?? "Standard delivery.",
        featured: editing?.featured ?? false,
        isActive: form.isActive,
        variants: [
          {
            id: variant?.id,
            name: variant?.name ?? "Standard",
            colorHex: "#8B7355",
            sku: variant?.sku ?? `SKU-${Date.now()}`,
            price,
            stock,
          },
        ],
      };

      if (editing) await adminService.updateProduct(editing.id, payload);
      else await adminService.createProduct(payload);
      setModalOpen(false);
      await load();
      notify({
        tone: "success",
        title: editing ? "Product updated" : "Product created",
      });
    } catch (err) {
      notify({
        tone: "error",
        title: "Unable to save product",
        description: err instanceof Error ? err.message : undefined,
      });
    }
  };

  const deactivate = async (product: AdminProduct) => {
    if (!window.confirm(`Deactivate ${product.name}?`)) return;
    try {
      await adminService.deactivateProduct(product.id);
      await load();
      notify({ tone: "success", title: "Product deactivated" });
    } catch (err) {
      notify({
        tone: "error",
        title: "Unable to deactivate product",
        description: err instanceof Error ? err.message : undefined,
      });
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-semibold">Products</h1>
        <Button onClick={openCreate}>Add Product</Button>
      </div>
      <div className="mt-6 overflow-x-auto rounded-2xl border border-border bg-surface">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border text-ink-muted">
              <th className="p-4">Product</th>
              <th className="p-4">Category</th>
              <th className="p-4">Price</th>
              <th className="p-4">Stock</th>
              <th className="p-4">Action</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => {
              const stock = product.variants.reduce(
                (sum, variant) => sum + variant.stock,
                0,
              );
              return (
                <tr
                  key={product.id}
                  className="border-b border-border last:border-0"
                >
                  <td className="p-4">{product.name}</td>
                  <td className="p-4">{product.category}</td>
                  <td className="p-4">{formatCurrency(product.price)}</td>
                  <td className="p-4">
                    {stock < 5 ? (
                      <Badge tone="danger">{stock} low</Badge>
                    ) : (
                      stock
                    )}
                  </td>
                  <td className="p-4">
                    <button
                      className="mr-3 underline"
                      onClick={() => openEdit(product)}
                    >
                      Edit
                    </button>
                    {product.isActive !== false && (
                      <button
                        className="text-danger underline"
                        onClick={() => void deactivate(product)}
                      >
                        Deactivate
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Product" : "Add Product"}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            label="Name"
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
          />
          <Input
            label="Slug"
            value={form.slug}
            onChange={(event) => setForm({ ...form, slug: event.target.value })}
          />
          <Input
            label="Subtitle"
            containerClassName="sm:col-span-2"
            value={form.subtitle}
            onChange={(event) =>
              setForm({ ...form, subtitle: event.target.value })
            }
          />
          <Select
            label="Category"
            value={form.categoryId}
            options={categories.map((category) => ({
              value: category.id,
              label: category.name,
            }))}
            onChange={(event) =>
              setForm({ ...form, categoryId: event.target.value })
            }
          />
          <Input
            label="Price (₹)"
            type="number"
            value={form.price}
            onChange={(event) =>
              setForm({ ...form, price: event.target.value })
            }
          />
          <Input
            label="Stock"
            type="number"
            value={form.stock}
            onChange={(event) =>
              setForm({ ...form, stock: event.target.value })
            }
          />
          <Select
            label="Status"
            value={form.isActive ? "active" : "inactive"}
            options={[
              { value: "active", label: "Active" },
              { value: "inactive", label: "Inactive" },
            ]}
            onChange={(event) =>
              setForm({ ...form, isActive: event.target.value === "active" })
            }
          />
          <div className="flex items-end justify-end gap-2 sm:col-span-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => void save()}>
              {editing ? "Save Changes" : "Create Product"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
