import { NavLink, Outlet } from "react-router-dom";
import { LayoutDashboard, Package, Tags, ShoppingBag } from "lucide-react";
import { useAuthActions } from "@/features/auth/context/AuthContext";
import { Button } from "@/components/ui";

const links = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/products", label: "Products", icon: Package },
  { to: "/admin/categories", label: "Categories", icon: Tags },
  { to: "/admin/orders", label: "Orders", icon: ShoppingBag },
];

export function AdminLayout() {
  const { logout } = useAuthActions();
  return (
    <div className="min-h-dvh bg-canvas text-ink">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
          <NavLink
            to="/admin/dashboard"
            className="font-display text-xl font-semibold"
          >
            ShopEasy Admin
          </NavLink>
          <Button variant="outline" size="sm" onClick={() => void logout()}>
            Logout
          </Button>
        </div>
      </header>
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[180px_1fr]">
        <nav
          className="flex gap-2 overflow-x-auto lg:flex-col"
          aria-label="Admin navigation"
        >
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${
                  isActive
                    ? "bg-ink text-canvas"
                    : "text-ink-muted hover:bg-surface"
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>
        <main className="min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
