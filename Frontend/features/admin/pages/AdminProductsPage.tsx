import { useEffect, useMemo, useState } from "react";
import { ArrowUpDown, Plus, Search } from "lucide-react";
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
import { appendAuditLog } from "../utils/adminAutomation";

interface VariantFormRow {
  id?: string;
  name: string;
  sku: string;
  stock: string;
}

interface ProductForm {
  name: string;
  slug: string;
  subtitle: string;
  categoryId: string;
  price: string;
  isActive: boolean;
  variants: VariantFormRow[];
}

const emptyForm: ProductForm = {
  name: "",
  slug: "",
  subtitle: "",
  categoryId: "",
  price: "",
  isActive: true,
  variants: [{ name: "Standard", sku: "", stock: "0" }],
};

type SortField = "name" | "price" | "stock";
type SortDir = "asc" | "desc";

export function AdminProductsPage() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminProduct | null>(null);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [stockFilter, setStockFilter] = useState("ALL");
  const [sortField, setSortField] = useState<SortField>("name");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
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
    setForm({
      ...emptyForm,
      categoryId: categories[0]?.id ?? "",
      variants: [{ name: "Standard", sku: `SKU-${Date.now()}`, stock: "0" }],
    });
    setModalOpen(true);
  };

  const openEdit = (product: AdminProduct) => {
    setEditing(product);
    setForm({
      name: product.name,
      slug: product.slug,
      subtitle: product.subtitle,
      categoryId: product.categoryId,
      price: String(product.price / PAISE_PER_RUPEE),
      isActive: product.isActive !== false,
      variants:
        product.variants.length > 0
          ? product.variants.map((v) => ({
              id: v.id,
              name: v.name,
              sku: v.sku,
              stock: String(v.stock),
            }))
          : [{ name: "Standard", sku: `SKU-${Date.now()}`, stock: "0" }],
    });
    setModalOpen(true);
  };

  const save = async () => {
    const priceRupees = Number(form.price);
    const price = Number.isFinite(priceRupees)
      ? rupeesToPaise(priceRupees)
      : Number.NaN;

    const parsedVariants = form.variants.map((v) => ({
      id: v.id,
      name: v.name.trim() || "Standard",
      colorHex: "#8B7355",
      sku: v.sku.trim() || `SKU-${Date.now()}`,
      price,
      stock: Number(v.stock),
    }));

    const invalidStock = parsedVariants.some(
      (v) => !Number.isInteger(v.stock) || v.stock < 0,
    );

    if (
      !form.name.trim() ||
      !form.slug.trim() ||
      !form.categoryId ||
      !Number.isSafeInteger(price) ||
      invalidStock
    ) {
      notify({ tone: "error", title: "Please enter valid product details" });
      return;
    }

    setSaving(true);
    try {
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
        variants: parsedVariants,
      };

      if (editing) await adminService.updateProduct(editing.id, payload);
      else await adminService.createProduct(payload);

      appendAuditLog({
        action: "STOCK_UPDATE",
        target: form.name.trim(),
        detail: parsedVariants.map((v) => `${v.name}: ${v.stock}`).join(", "),
      });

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
    } finally {
      setSaving(false);
    }
  };

  const deactivate = async (product: AdminProduct) => {
    if (!window.confirm(`Deactivate ${product.name}?`)) return;
    const prev = products;
    setProducts((curr) =>
      curr.map((p) => (p.id === product.id ? { ...p, isActive: false } : p)),
    );
    try {
      await adminService.deactivateProduct(product.id);
      appendAuditLog({
        action: "PRODUCT_TOGGLE",
        target: product.name,
        detail: "Deactivated product",
      });
      await load();
      notify({ tone: "success", title: "Product deactivated" });
    } catch (err) {
      setProducts(prev);
      notify({
        tone: "error",
        title: "Unable to deactivate product",
        description: err instanceof Error ? err.message : undefined,
      });
    }
  };

  const bulkDeactivate = async () => {
    if (selectedIds.length === 0) return;
    if (
      !window.confirm(
        `Deactivate ${selectedIds.length} selected product(s)?`,
      )
    ) {
      return;
    }
    const prev = products;
    setProducts((curr) =>
      curr.map((p) =>
        selectedIds.includes(p.id) ? { ...p, isActive: false } : p,
      ),
    );
    try {
      await Promise.all(
        selectedIds.map((id) => adminService.deactivateProduct(id)),
      );
      appendAuditLog({
        action: "BULK_ACTION",
        target: `${selectedIds.length} products`,
        detail: "Bulk deactivated",
      });
      setSelectedIds([]);
      await load();
      notify({ tone: "success", title: "Selected products deactivated" });
    } catch (err) {
      setProducts(prev);
      notify({
        tone: "error",
        title: "Bulk action failed",
        description: err instanceof Error ? err.message : undefined,
      });
    }
  };

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  };

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products
      .filter((p) => {
        if (categoryFilter !== "ALL" && p.categoryId !== categoryFilter) {
          return false;
        }
        const totalStock = p.variants.reduce((s, v) => s + v.stock, 0);
        const minVariantStock = p.variants.reduce(
          (m, v) => Math.min(m, v.stock),
          p.variants[0]?.stock ?? 0,
        );
        if (stockFilter === "OUT" && minVariantStock > 0) return false;
        if (
          stockFilter === "LOW" &&
          (minVariantStock <= 0 || minVariantStock > 5)
        ) {
          return false;
        }
        if (stockFilter === "IN_STOCK" && totalStock <= 0) return false;

        if (!q) return true;
        return (
          p.name.toLowerCase().includes(q) ||
          p.slug.toLowerCase().includes(q) ||
          p.variants.some((v) => v.sku.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        const dir = sortDir === "asc" ? 1 : -1;
        if (sortField === "name") return a.name.localeCompare(b.name) * dir;
        if (sortField === "price") return (a.price - b.price) * dir;
        const aStock = a.variants.reduce((s, v) => s + v.stock, 0);
        const bStock = b.variants.reduce((s, v) => s + v.stock, 0);
        return (aStock - bStock) * dir;
      });
  }, [products, search, categoryFilter, stockFilter, sortField, sortDir]);

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredProducts.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredProducts.map((p) => p.id));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold">Products</h1>
          <p className="mt-1 text-sm text-ink-muted">
            {filteredProducts.length} of {products.length} products
          </p>
        </div>
        <div className="flex items-center gap-2">
          {selectedIds.length > 0 && (
            <Button variant="outline" size="sm" onClick={() => void bulkDeactivate()}>
              Deactivate ({selectedIds.length})
            </Button>
          )}
          <Button
            onClick={openCreate}
            leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
            className="h-10 cursor-pointer items-center rounded-xl bg-[#2c4a6e] px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#223a57] md:inline-flex mt-1"
          >
            Add Product
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-2xl border border-border bg-surface p-4 sm:grid-cols-3">
        <Input
          placeholder="Search by name, slug, or SKU..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          leftAdornment={<Search className="h-4 w-4" />}
        />
        <Select
          aria-label="Filter by category"
          value={categoryFilter}
          options={[
            { value: "ALL", label: "All categories" },
            ...categories.map((c) => ({ value: c.id, label: c.name })),
          ]}
          onChange={(e) => setCategoryFilter(e.target.value)}
        />
        <Select
          aria-label="Filter by stock status"
          value={stockFilter}
          options={[
            { value: "ALL", label: "All stock levels" },
            { value: "IN_STOCK", label: "In stock" },
            { value: "LOW", label: "Low stock (1–5)" },
            { value: "OUT", label: "Out of stock (0)" },
          ]}
          onChange={(e) => setStockFilter(e.target.value)}
        />
      </div>

      {/* Table */}
      <div className="max-h-[68dvh] overflow-auto rounded-2xl border border-border bg-surface">
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 z-10 border-b border-border bg-surface-muted/95 text-xs uppercase tracking-wider text-ink-muted backdrop-blur">
            <tr>
              <th className="p-4 w-10">
                <input
                  type="checkbox"
                  aria-label="Select all products"
                  checked={
                    filteredProducts.length > 0 &&
                    selectedIds.length === filteredProducts.length
                  }
                  onChange={toggleSelectAll}
                  className="cursor-pointer"
                />
              </th>
              <th className="p-4">
                <button
                  type="button"
                  onClick={() => toggleSort("name")}
                  className="inline-flex cursor-pointer items-center gap-1 font-semibold hover:text-ink"
                >
                  Product <ArrowUpDown className="h-3.5 w-3.5" />
                </button>
              </th>
              <th className="p-4">Category</th>
              <th className="p-4">
                <button
                  type="button"
                  onClick={() => toggleSort("price")}
                  className="inline-flex cursor-pointer items-center gap-1 font-semibold hover:text-ink"
                >
                  Price <ArrowUpDown className="h-3.5 w-3.5" />
                </button>
              </th>
              <th className="p-4">
                <button
                  type="button"
                  onClick={() => toggleSort("stock")}
                  className="inline-flex cursor-pointer items-center gap-1 font-semibold hover:text-ink"
                >
                  Stock <ArrowUpDown className="h-3.5 w-3.5" />
                </button>
              </th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.map((product) => {
              const totalStock = product.variants.reduce(
                (sum, variant) => sum + variant.stock,
                0,
              );
              const minVariantStock = product.variants.reduce(
                (min, variant) => Math.min(min, variant.stock),
                product.variants[0]?.stock ?? 0,
              );
              const isSelected = selectedIds.includes(product.id);

              return (
                <tr
                  key={product.id}
                  className="border-b border-border last:border-0 hover:bg-surface-muted/40"
                >
                  <td className="p-4">
                    <input
                      type="checkbox"
                      aria-label={`Select ${product.name}`}
                      checked={isSelected}
                      onChange={() =>
                        setSelectedIds((prev) =>
                          isSelected
                            ? prev.filter((id) => id !== product.id)
                            : [...prev, product.id],
                        )
                      }
                      className="cursor-pointer"
                    />
                  </td>
                  <td className="p-4">
                    <div className="font-medium text-ink">{product.name}</div>
                    <div className="text-xs text-ink-muted">
                      {product.variants.length} variant
                      {product.variants.length === 1 ? "" : "s"} · min{" "}
                      <span className="tabular-nums">{minVariantStock}</span>{" "}
                      left
                    </div>
                  </td>
                  <td className="p-4 text-ink-muted">{product.category}</td>
                  <td className="p-4 font-medium tabular-nums">
                    {formatCurrency(product.price)}
                  </td>
                  <td className="p-4 tabular-nums">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{totalStock}</span>
                      {minVariantStock <= 0 ? (
                        <Badge tone="danger">Out</Badge>
                      ) : minVariantStock <= 5 ? (
                        <Badge tone="accent">Low</Badge>
                      ) : (
                        <Badge tone="success">OK</Badge>
                      )}
                    </div>
                  </td>
                  <td className="p-4">
                    {product.isActive !== false ? (
                      <Badge tone="success">Active</Badge>
                    ) : (
                      <Badge tone="neutral">Inactive</Badge>
                    )}
                  </td>
                  <td className="p-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      className="mr-3 cursor-pointer font-medium text-[#2c4a6e] underline"
                      onClick={() => openEdit(product)}
                    >
                      Edit
                    </button>
                    {product.isActive !== false && (
                      <Button
                        type="button"
                        onClick={() => void deactivate(product)}
                        className="h-10 cursor-pointer items-center rounded-xl bg-[#2c4a6e] px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#223a57] md:inline-flex mt-1"
                      >
                        Deactivate
                      </Button>
                    )}
                  </td>
                </tr>
              );
            })}
            {filteredProducts.length === 0 && (
              <tr>
                <td colSpan={7} className="p-8 text-center text-ink-muted">
                  No products match the current filters.
                </td>
              </tr>
            )}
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

          <div className="sm:col-span-2 space-y-2 border-t border-border pt-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Variant Stock (Exact Target Quantities)
            </p>
            {form.variants.map((v, idx) => (
              <div
                key={v.id ?? idx}
                className="grid grid-cols-[1fr_1fr_100px] gap-2 items-end"
              >
                <Input
                  label={idx === 0 ? "Variant" : undefined}
                  value={v.name}
                  onChange={(e) => {
                    const next = [...form.variants];
                    next[idx] = { ...v, name: e.target.value };
                    setForm({ ...form, variants: next });
                  }}
                />
                <Input
                  label={idx === 0 ? "SKU" : undefined}
                  value={v.sku}
                  onChange={(e) => {
                    const next = [...form.variants];
                    next[idx] = { ...v, sku: e.target.value };
                    setForm({ ...form, variants: next });
                  }}
                />
                <Input
                  label={idx === 0 ? "Stock" : undefined}
                  type="number"
                  min={0}
                  value={v.stock}
                  onChange={(e) => {
                    const next = [...form.variants];
                    next[idx] = { ...v, stock: e.target.value };
                    setForm({ ...form, variants: next });
                  }}
                />
              </div>
            ))}
          </div>

          <div className="flex items-end justify-end gap-2 sm:col-span-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button
              isLoading={saving}
              onClick={() => void save()}
              className="h-10 cursor-pointer items-center rounded-xl bg-[#2c4a6e] px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#223a57] md:inline-flex mt-1"
            >
              {editing ? "Save Changes" : "Create Product"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
