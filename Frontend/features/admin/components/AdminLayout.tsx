import { useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Package,
  ShoppingBag,
  Tags,
} from "lucide-react";
import { useAuthActions, useAuthState } from "@/features/auth/context/AuthContext";
import { Button } from "@/components/ui";
import { cn } from "@/utils/cn";

const links = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/products", label: "Products", icon: Package },
  { to: "/admin/categories", label: "Categories", icon: Tags },
  { to: "/admin/orders", label: "Orders", icon: ShoppingBag },
];

export function AdminLayout() {
  const { logout } = useAuthActions();
  const { user } = useAuthState();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const currentLink =
    links.find((l) => location.pathname.startsWith(l.to)) ?? links[0];

  return (
    <div className="flex min-h-dvh bg-canvas text-ink">
      {/* Collapsible Left Sidebar */}
      <aside
        aria-label="Admin navigation"
        className={cn(
          "hidden shrink-0 border-r border-border bg-surface transition-all duration-200 lg:flex lg:flex-col",
          collapsed ? "w-[72px]" : "w-60",
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-border px-4">
          {!collapsed && (
            <NavLink
              to="/admin/dashboard"
              className="font-display text-lg font-semibold tracking-tight text-ink"
            >
              ShopEasy <span className="text-accent">Admin</span>
            </NavLink>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="ml-auto inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-border bg-canvas text-ink-muted hover:bg-surface-muted hover:text-ink"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-1 p-3">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              title={collapsed ? label : undefined}
              className={({ isActive }) =>
                cn(
                  "relative flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all",
                  isActive
                    ? "bg-[#2c241e] text-white shadow-xs before:absolute before:left-0 before:top-1/2 before:h-5 before:w-1 before:-translate-y-1/2 before:rounded-r-full before:bg-gradient-to-b before:from-[#2c4a6e] before:to-[#a86444]"
                    : "text-ink-muted hover:bg-surface-muted hover:text-ink",
                )
              }
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {!collapsed && <span>{label}</span>}
            </NavLink>
          ))}
        </nav>

        {!collapsed && user && (
          <div className="border-t border-border p-4 text-xs text-ink-muted">
            <p className="font-semibold text-ink truncate">{user.name}</p>
            <p className="truncate">{user.email}</p>
          </div>
        )}
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-surface/95 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-2 text-sm">
            <span className="font-semibold text-ink-muted">Admin</span>
            <span className="text-ink-subtle">/</span>
            <span className="font-semibold text-ink">{currentLink.label}</span>
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-canvas px-3 text-xs font-semibold text-ink transition-colors hover:bg-surface-muted"
            >
              <span>View Storefront</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<LogOut className="h-3.5 w-3.5" aria-hidden="true" />}
              onClick={() => void logout()}
            >
              Logout
            </Button>
          </div>
        </header>

        {/* Mobile Nav Strip */}
        <nav
          className="flex gap-2 overflow-x-auto border-b border-border bg-surface px-4 py-2 lg:hidden"
          aria-label="Mobile admin navigation"
        >
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  "flex shrink-0 items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold",
                  isActive
                    ? "bg-[#2c241e] text-white"
                    : "text-ink-muted hover:bg-surface-muted",
                )
              }
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>

        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
