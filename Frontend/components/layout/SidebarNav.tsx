import { memo, useEffect, useState } from "react";
import { adminService } from "@/services/admin.service";
import { NavLink, useLocation } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  Home,
  Lamp,
  Layers,
  Package,
  ShoppingBag,
  Sparkles,
  Store,
  User,
} from "lucide-react";
import { useAuthState } from "@/features/auth/context/AuthContext";
import { useCartActions, useCartState } from "@/features/cart/context/CartContext";
import { useWishlistState } from "@/features/wishlist/context/WishlistContext";
import { cn } from "@/utils/cn";

const SIDEBAR_ITEMS = [
  { to: "/", label: "Home", icon: Home, end: true },
  { to: "/shop", label: "All Objects", icon: Store, end: false },
  { to: "/shop?category=Ceramics", label: "Ceramics", icon: Package, end: false },
  { to: "/shop?category=Lighting", label: "Lighting", icon: Lamp, end: false },
  { to: "/shop?category=Textiles", label: "Textiles", icon: Layers, end: false },
  { to: "/shop?category=Objects", label: "Home Accents", icon: Sparkles, end: false },
] as const;

export const SidebarNav = memo(function SidebarNav() {
  const [collapsed, setCollapsed] = useState(false);
  const [sidebarItems, setSidebarItems] = useState<
    Array<{ to: string; label: string; icon: typeof Home; end: boolean }>
  >([...SIDEBAR_ITEMS]);

  useEffect(() => {
    adminService
      .getCategories()
      .then((res) => {
        if (res.categories.length > 0) {
          setSidebarItems([
            { to: "/", label: "Home", icon: Home, end: true },
            { to: "/shop", label: "All Objects", icon: Store, end: false },
            ...res.categories.map((c) => ({
              to: `/shop?category=${encodeURIComponent(c.name)}`,
              label: c.name,
              icon: Package,
              end: false,
            })),
          ]);
        }
      })
      .catch(() => {
        // keep defaults
      });
  }, []);
  const location = useLocation();
  const { isAuthenticated, user } = useAuthState();
  const { totals } = useCartState();
  const { openDrawer } = useCartActions();
  const { productIds: wishlistIds } = useWishlistState();

  return (
    <aside
      aria-label="Sidebar navigation"
      className={cn(
        "hidden shrink-0 border-r border-[#dfd4c3] bg-[#ede5d8]/70 transition-all duration-200 lg:flex lg:flex-col",
        collapsed ? "w-[72px]" : "w-60",
      )}
    >
      <div className="sticky top-0 flex h-[calc(100dvh-4rem)] flex-col justify-between p-3">
        <div>
          <div className="mb-3 flex items-center justify-between px-2">
            {!collapsed && (
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#6d6257]">
                Menu
              </span>
            )}
            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="ml-auto inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#d8cdbc] bg-white/80 text-ink transition-colors hover:bg-white"
            >
              {collapsed ? (
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>

          <nav className="flex flex-col gap-1">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const category = new URLSearchParams(location.search).get("category");
              const isActive = item.to.includes("?category=")
                ? category === item.to.split("category=")[1]
                : item.to === "/shop"
                  ? location.pathname === "/shop" && !category
                  : location.pathname === item.to;

              return (
                <NavLink
                  key={item.label}
                  to={item.to}
                  end={item.end}
                  title={collapsed ? item.label : undefined}
                  className={cn(
                    "group relative flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all",
                    isActive
                      ? "bg-[#2c241e] text-white shadow-xs before:absolute before:left-0 before:top-1/2 before:h-5 before:w-1 before:-translate-y-1/2 before:rounded-r-full before:bg-gradient-to-b before:from-[#2c4a6e] before:to-[#a86444]"
                      : "text-ink-muted hover:bg-white/80 hover:text-ink",
                  )}
                >
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0",
                      isActive ? "text-[#e8a87c]" : "text-ink-muted group-hover:text-[#2c4a6e]",
                    )}
                    aria-hidden="true"
                  />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col gap-1 border-t border-[#d8cdbc] pt-3">
          <NavLink
            to="/wishlist"
            title={collapsed ? "Saved items" : undefined}
            className={({ isActive }) =>
              cn(
                "flex cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors",
                isActive
                  ? "bg-[#2c4a6e] text-white"
                  : "text-ink-muted hover:bg-white/80 hover:text-ink",
              )
            }
          >
            <span className="flex items-center gap-3">
              <Heart className="h-4 w-4 shrink-0" aria-hidden="true" />
              {!collapsed && <span>Saved</span>}
            </span>
            {!collapsed && wishlistIds.length > 0 && (
              <span className="rounded-full bg-[#a86444] px-2 py-0.5 text-[11px] font-bold text-white">
                {wishlistIds.length}
              </span>
            )}
          </NavLink>

          <button
            type="button"
            onClick={openDrawer}
            title={collapsed ? "Bag" : undefined}
            className="flex cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold text-ink-muted transition-colors hover:bg-white/80 hover:text-ink"
          >
            <span className="flex items-center gap-3">
              <ShoppingBag className="h-4 w-4 shrink-0 text-[#a86444]" aria-hidden="true" />
              {!collapsed && <span>Bag</span>}
            </span>
            {!collapsed && (
              <span className="rounded-full bg-[#2c4a6e] px-2 py-0.5 text-[11px] font-bold text-white tabular-nums">
                {totals.itemCount}
              </span>
            )}
          </button>

          <NavLink
            to={isAuthenticated ? "/account" : "/login"}
            title={collapsed ? (isAuthenticated ? user?.name || "Account" : "Sign in") : undefined}
            className={({ isActive }) =>
              cn(
                "flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors",
                isActive
                  ? "bg-[#2c241e] text-white"
                  : "text-ink-muted hover:bg-white/80 hover:text-ink",
              )
            }
          >
            <User className="h-4 w-4 shrink-0" aria-hidden="true" />
            {!collapsed && (
              <span className="truncate">
                {isAuthenticated ? user?.name || "Account" : "Sign in"}
              </span>
            )}
          </NavLink>
        </div>
      </div>
    </aside>
  );
});
