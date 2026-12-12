import { memo, useCallback, useState, type FormEvent } from "react";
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
      <div className="bg-canvas px-3 py-1.5 text-center text-[10px] font-bold leading-relaxed tracking-[0.02em] text-white sm:px-4 sm:text-xs">
        <span className="inline-block rounded-sm bg-accent px-2 py-0.5 shadow-sm">
          Free express delivery across India on orders over {formatCurrency(FREE_SHIPPING_THRESHOLD_PAISE)}
        </span>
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
          {NAV_LINKS.map((item) => (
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
                  "relative rounded-full px-2.5 py-2 text-[13px] font-semibold transition-colors after:absolute after:bottom-[-9px] after:left-1/2 after:h-1 after:-translate-x-1/2 after:rounded-full after:transition-all focus-visible:outline-offset-2",
                  active
                    ? "bg-surface-muted text-accent after:w-10 after:bg-accent"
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
                className="inline-flex h-11 items-center gap-1.5 rounded-xl px-2.5 text-sm font-semibold text-ink transition-colors hover:bg-surface-muted"
              >
                <User className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Sign in</span>
              </Link>
              <Link
                to="/register"
                className="hidden h-11 items-center rounded-xl bg-accent px-3.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-accent-hover md:inline-flex"
              >
                Create account
              </Link>
            </>
          )}

          <button
            type="button"
            onClick={openDrawer}
            aria-label={`Open cart (${totals.itemCount} items)`}
            className="relative inline-flex h-11 items-center gap-2 rounded-xl bg-accent px-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-accent-hover cursor-pointer"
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
          {NAV_LINKS.map((item) => (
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
