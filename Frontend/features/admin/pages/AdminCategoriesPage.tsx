import { useEffect, useState } from "react";
import { Button, Input, useToast } from "@/components/ui";
import { adminService, type AdminCategory } from "@/services/admin.service";

export function AdminCategoriesPage() {
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [name, setName] = useState("");
  const [editing, setEditing] = useState<AdminCategory | null>(null);
  const { notify } = useToast();

  const load = () =>
    adminService.getCategories().then((res) => setCategories(res.categories));
  useEffect(() => {
    void load();
  }, []);

  const save = async () => {
    try {
      if (editing) await adminService.updateCategory(editing.id, name);
      else await adminService.createCategory(name);
      setName("");
      setEditing(null);
      await load();
      notify({
        tone: "success",
        title: editing ? "Category updated" : "Category created",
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
    <div>
      <h1 className="font-display text-3xl font-semibold">Categories</h1>
      <div className="mt-5 flex max-w-xl gap-3">
        <Input
          label="Category name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <Button className="mt-7 hidden h-10 cursor-pointer items-center rounded-xl bg-[#2c4a6e] px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#223a57] md:inline-flex"
  onClick={() => void save()}>
          {editing ? "Update" : "Add"}
        </Button>
      </div>
      <div className="mt-6 overflow-x-auto rounded-2xl border border-border bg-surface">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border text-ink-muted">
              <th className="p-4">Name</th>
              <th className="p-4">Slug</th>
              <th className="p-4">Products</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((category) => (
              <tr
                key={category.id}
                className="border-b border-border last:border-0"
              >
                <td className="p-4">{category.name}</td>
                <td className="p-4">{category.slug}</td>
                <td className="p-4">{category.productCount}</td>
                <td className="p-4">
                  <button
                    className="mr-3 underline"
                    onClick={() => {
                      setEditing(category);
                      setName(category.name);
                    }}
                  >
                    Edit
                  </button>
                  <button
                    className="text-danger underline"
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
