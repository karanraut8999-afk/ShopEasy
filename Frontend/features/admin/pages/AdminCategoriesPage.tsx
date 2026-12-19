import { useEffect, useState } from "react";
import { Button, Input, Select, useToast } from "@/components/ui";
import { adminService, type AdminCategory } from "@/services/admin.service";

interface SubcategoryDraft {
  name: string;
  image: string;
}

const CUSTOM_SUBCATS_KEY = "shopeasy.admin.subcategories.v1";

export function AdminCategoriesPage() {
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [name, setName] = useState("");
  const [primaryImage, setPrimaryImage] = useState("");
  const [subCount, setSubCount] = useState(2);
  const [subcategories, setSubcategories] = useState<SubcategoryDraft[]>([
    { name: "", image: "" },
    { name: "", image: "" },
  ]);
  const [editing, setEditing] = useState<AdminCategory | null>(null);
  const { notify } = useToast();

  const load = () =>
    adminService.getCategories().then((res) => setCategories(res.categories));

  useEffect(() => {
    void load();
  }, []);

  const handleSubCountChange = (count: number) => {
    setSubCount(count);
    setSubcategories((prev) => {
      const next = [...prev];
      while (next.length < count) next.push({ name: "", image: "" });
      return next.slice(0, count);
    });
  };

  const save = async () => {
    if (!name.trim()) {
      notify({ tone: "error", title: "Category name is required" });
      return;
    }

    try {
      if (editing) {
        await adminService.updateCategory(editing.id, name.trim());
      } else {
        await adminService.createCategory(name.trim());
      }

      // Persist category primary image & subcategories locally for storefront strip
      try {
        const raw = window.localStorage.getItem(CUSTOM_SUBCATS_KEY);
        const existing = raw ? (JSON.parse(raw) as unknown[]) : [];
        const validSubs = subcategories
          .filter((s) => s.name.trim())
          .map((s, idx) => ({
            id: `${name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${idx + 1}`,
            label: s.name.trim(),
            parentCategory: name.trim(),
            query: s.name.trim().toLowerCase(),
            image:
              s.image.trim() ||
              primaryImage.trim() ||
              "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=240&q=80",
          }));
        window.localStorage.setItem(
          CUSTOM_SUBCATS_KEY,
          JSON.stringify([...(Array.isArray(existing) ? existing : []), ...validSubs]),
        );
      } catch {
        // ignore storage errors
      }

      setName("");
      setPrimaryImage("");
      setSubCount(2);
      setSubcategories([
        { name: "", image: "" },
        { name: "", image: "" },
      ]);
      setEditing(null);
      await load();
      notify({
        tone: "success",
        title: editing ? "Category updated" : "Category & subcategories created",
      });
    } catch (err) {
      notify({
        tone: "error",
        title: "Unable to save category",
        description: err instanceof Error ? err.message : undefined,
      });
    }
  };

  const remove = async (category: AdminCategory) => {
    if (!window.confirm(`Delete ${category.name}?`)) return;
    try {
      await adminService.deleteCategory(category.id);
      await load();
      notify({ tone: "success", title: "Category deleted" });
    } catch (err) {
      notify({
        tone: "error",
        title: "Unable to delete category",
        description: err instanceof Error ? err.message : undefined,
      });
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-semibold">Categories</h1>

      <div className="max-w-2xl space-y-4 rounded-2xl border border-border bg-surface p-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            label="Category Name"
            placeholder="e.g. Electronics"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input
            label="Primary Image Link (URL)"
            placeholder="https://..."
            value={primaryImage}
            onChange={(e) => setPrimaryImage(e.target.value)}
          />
        </div>

        {!editing && (
          <div className="space-y-3 border-t border-border pt-3">
            <Select
              label="Number of Subcategories"
              value={String(subCount)}
              options={[
                { value: "0", label: "0 Subcategories" },
                { value: "1", label: "1 Subcategory" },
                { value: "2", label: "2 Subcategories" },
                { value: "3", label: "3 Subcategories" },
                { value: "4", label: "4 Subcategories" },
              ]}
              onChange={(e) => handleSubCountChange(Number(e.target.value))}
            />

            {subcategories.map((sub, idx) => (
              <div
                key={idx}
                className="grid gap-2 rounded-xl border border-border bg-surface-muted/40 p-3 sm:grid-cols-2"
              >
                <Input
                  label={`Subcategory ${idx + 1} Name`}
                  placeholder={`e.g. Subcategory ${idx + 1}`}
                  value={sub.name}
                  onChange={(e) => {
                    const next = [...subcategories];
                    next[idx] = { ...sub, name: e.target.value };
                    setSubcategories(next);
                  }}
                />
                <Input
                  label={`Subcategory ${idx + 1} Image Link`}
                  placeholder="https://..."
                  value={sub.image}
                  onChange={(e) => {
                    const next = [...subcategories];
                    next[idx] = { ...sub, image: e.target.value };
                    setSubcategories(next);
                  }}
                />
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2 pt-1">
          <Button onClick={() => void save()}
            className="hidden h-10 cursor-pointer items-center rounded-xl bg-[#2c4a6e] px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#223a57] md:inline-flexmt-1">
            {editing ? "Update Category" : "Create Category"}
          </Button>
          {editing && (
            <Button
              variant="outline"
              onClick={() => {
                setEditing(null);
                setName("");
              }}
            >
              Cancel
            </Button>
          )}
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-surface">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border text-ink-muted">
              <th className="p-4">Name</th>
              <th className="p-4">Web Link Name</th>
              <th className="p-4">Products</th>
              <th className="p-4">Action</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((category) => (
              <tr
                key={category.id}
                className="border-b border-border last:border-0"
              >
                <td className="p-4 font-medium">{category.name}</td>
                <td className="p-4 text-ink-muted">{category.slug}</td>
                <td className="p-4 tabular-nums">{category.productCount}</td>
                <td className="p-4">
                  <button
                    type="button"
                    className="mr-3 cursor-pointer underline"
                    onClick={() => {
                      setEditing(category);
                      setName(category.name);
                    }}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="cursor-pointer text-danger underline"
                    onClick={() => void remove(category)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
