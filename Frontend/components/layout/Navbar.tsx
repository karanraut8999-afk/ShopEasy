import { memo, useCallback, useEffect, useState, type FormEvent } from "react";
import { adminService } from "@/services/admin.service";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { Heart, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { Drawer } from "@/components/ui";
import {
  useAuthActions,
  useAuthState,
} from "@/features/auth/context/AuthContext";
import {
  useCartActions,
  useCartState,
} from "@/features/cart/context/CartContext";
import { useWishlistState } from "@/features/wishlist/context/WishlistContext";
import { cn } from "@/utils/cn";
import {
  FREE_SHIPPING_THRESHOLD_PAISE,
  formatCurrency,
} from "@/features/cart/utils/cartMath";
import { BrandMark } from "./BrandMark";

const NAV_LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/shop", label: "Shop", end: false },
  { to: "/shop?category=Ceramics", label: "Ceramics", end: false },
  { to: "/shop?category=Lighting", label: "Lighting", end: false },
  { to: "/shop?category=Textiles", label: "Textiles", end: false },
  { to: "/shop?category=Objects", label: "Home accents", end: false },
] as const;

export const Navbar = memo(function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, user, isAdmin } = useAuthState();
  const { logout } = useAuthActions();
  const { totals } = useCartState();
  const { openDrawer } = useCartActions();
  const { productIds: wishlistIds } = useWishlistState();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [navLinks, setNavLinks] = useState<
    Array<{ to: string; label: string; end: boolean }>
  >([...NAV_LINKS]);

  useEffect(() => {
    adminService
      .getCategories()
      .then((res) => {
        if (res.categories.length > 0) {
          setNavLinks([
            { to: "/", label: "Home", end: true },
            { to: "/shop", label: "Shop", end: false },
            ...res.categories.map((c) => ({
              to: `/shop?category=${encodeURIComponent(c.name)}`,
              label: c.name,
              end: false,
            })),
          ]);
        }
      })
      .catch(() => {
        // keep defaults
      });
  }, []);

  const handleSearchSubmit = useCallback(
    (e: FormEvent) => {
      e.preventDefault();
      const q = searchTerm.trim();
      setSearchOpen(false);
      navigate(q ? `/shop?search=${encodeURIComponent(q)}` : "/shop");
    },
    [navigate, searchTerm],
  );

  return (
    <header className="relative z-40 border-b border-border bg-canvas">
      {/* Announcement strip */}
      <div className="bg-[#2c241e] px-3 py-1.5 text-center text-[11px] font-medium leading-relaxed tracking-[0.02em] text-[#f5efe6] sm:px-4 sm:text-xs">
        Free shipping on orders over {formatCurrency(FREE_SHIPPING_THRESHOLD_PAISE)}
      </div>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: mobile menu + brand */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink hover:bg-surface-muted lg:hidden cursor-pointer"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          <Link to="/" aria-label="ShopEasy Home" className="rounded-md">
            <BrandMark />
          </Link>
        </div>

        {/* Center: desktop navigation */}
        <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
          {navLinks.map((item) => (
            <NavLink
              key={item.label}
              to={item.to}
              end={item.end}
              className={({ isActive }) => {
                const category = new URLSearchParams(location.search).get("category");
                const active = item.to.includes("?category=")
                  ? category === item.to.split("category=")[1]
                  : item.to === "/shop"
                    ? location.pathname === "/shop" && !category
                    : isActive;
                return cn(
                  "relative cursor-pointer rounded-full px-3 py-1.5 text-[13px] font-semibold transition-all after:absolute after:bottom-[-9px] after:left-1/2 after:h-1 after:-translate-x-1/2 after:rounded-full after:transition-all focus-visible:outline-offset-2",
                  active
                    ? "bg-[#ede5d8] text-[#2c4a6e] shadow-xs after:w-9 after:bg-gradient-to-r after:from-[#2c4a6e] after:to-[#a86444]"
                    : "text-ink-muted after:w-0 hover:bg-surface-muted hover:text-ink",
                );
              }}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right: search, wishlist, account, bag */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label="Toggle product search"
            aria-expanded={searchOpen}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink cursor-pointer"
          >
            {searchOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Search className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <Link
            to="/wishlist"
            aria-label={`Saved items (${wishlistIds.length})`}
            className="relative inline-flex h-11 w-11 items-center justify-center rounded-xl text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
          >
            <Heart className="h-4 w-4" aria-hidden="true" />
            {wishlistIds.length > 0 && (
              <span className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-semibold text-white">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          {isAuthenticated ? (
            <div className="hidden items-center gap-1 sm:flex">
              {isAdmin && (
                <Link
                  to="/admin/dashboard"
                  className="rounded-lg px-2.5 py-2 text-xs font-medium text-ink hover:bg-surface-muted"
                >
                  Admin
                </Link>
              )}
              <Link
                to="/account"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-ink transition-colors hover:bg-surface-muted"
              >
                <User className="h-4 w-4" aria-hidden="true" />
                <span className="max-w-24 truncate">{user?.name}</span>
              </Link>
              <button
                type="button"
                onClick={logout}
                className="rounded-lg px-2 py-1 text-xs text-ink-muted hover:bg-surface-muted hover:text-ink cursor-pointer"
              >
                Sign out
              </button>
            </div>
          ) : (
            <>
              <Link
                to="/login"
                aria-label="Sign in"
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-border-strong bg-white px-3.5 text-sm font-semibold text-ink shadow-xs transition-colors hover:bg-surface-muted"
              >
                <User className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Sign in</span>
              </Link>
              <Link
                to="/register"
                className="hidden h-10 cursor-pointer items-center rounded-xl bg-[#2c4a6e] px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#223a57] md:inline-flex"
              >
                Create account
              </Link>
            </>
          )}

          <button
            type="button"
            onClick={openDrawer}
            aria-label={`Open cart (${totals.itemCount} items)`}
            className="relative inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-[#a86444] px-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#8f5337]"
          >
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Bag</span>
            <span className="tabular-nums">{totals.itemCount}</span>
          </button>
        </div>
      </div>

      {/* Expandable quick search bar */}
      {searchOpen && (
        <div className="border-t border-border bg-surface px-4 py-3 animate-fade-slide-up">
          <form
            onSubmit={handleSearchSubmit}
            className="mx-auto flex max-w-3xl items-center gap-2 rounded-xl border-2 border-[#1687FF] bg-surface px-3 shadow-[0_0_0_2px_rgba(22,135,255,0.12)] focus-within:shadow-[0_0_0_4px_rgba(22,135,255,0.18)]"
          >
            <Search
              className="h-4 w-4 shrink-0 text-ink-subtle"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search ceramics, lighting and textiles"
              autoFocus
              className="h-11 flex-1 bg-transparent text-sm font-medium text-ink placeholder:text-ink-subtle focus:outline-none"
            />
            <button
              type="submit"
              className="h-10 rounded-lg bg-accent px-4 text-sm font-semibold text-white hover:bg-accent-hover cursor-pointer"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      <Drawer
        isOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        title="Menu"
        side="left"
        size="sm"
      >
        <nav className="flex flex-col gap-1">
          {navLinks.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className="min-h-11 rounded-xl px-3 py-3 text-base font-semibold text-ink hover:bg-surface-muted"
            >
              {item.label}
            </Link>
          ))}
          <hr className="my-3 border-border" />
          <Link
            to="/wishlist"
            onClick={() => setMobileOpen(false)}
            className="min-h-11 rounded-xl px-3 py-3 text-base font-semibold text-ink hover:bg-surface-muted"
          >
            Saved items ({wishlistIds.length})
          </Link>
          <Link
            to={isAuthenticated ? "/account" : "/login"}
            onClick={() => setMobileOpen(false)}
            className="min-h-11 rounded-xl px-3 py-3 text-base font-semibold text-ink hover:bg-surface-muted"
          >
            {isAuthenticated
              ? `Account (${user?.name})`
              : "Sign in / Create Account"}
          </Link>
          {isAdmin && (
            <Link
              to="/admin/dashboard"
              onClick={() => setMobileOpen(false)}
              className="min-h-11 rounded-xl px-3 py-3 text-base font-semibold text-ink hover:bg-surface-muted"
            >
              Admin Dashboard
            </Link>
          )}
        </nav>
      </Drawer>
    </header>
  );
});
