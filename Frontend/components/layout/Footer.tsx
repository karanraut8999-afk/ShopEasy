import { memo } from "react";
import { Link } from "react-router-dom";
import { Mail, Phone } from "lucide-react";
import { BrandMark } from "./BrandMark";

export const Footer = memo(function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          <div className="sm:col-span-2 lg:col-span-4">
            <BrandMark showTagline />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-muted">
              Thoughtfully crafted homeware, architectural lighting, and natural textiles made in small studio runs for enduring everyday rituals.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 lg:col-span-4">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-ink">
                Shop
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-ink-muted">
                <li><Link to="/shop" className="hover:text-ink">All collections</Link></li>
                <li><Link to="/shop?category=Ceramics" className="hover:text-ink">Ceramics</Link></li>
                <li><Link to="/shop?category=Lighting" className="hover:text-ink">Lighting</Link></li>
                <li><Link to="/shop?category=Textiles" className="hover:text-ink">Textiles</Link></li>
                <li><Link to="/shop?category=Objects" className="hover:text-ink">Home accents</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-ink">
                Your account
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-ink-muted">
                <li><Link to="/account" className="hover:text-ink">Account details</Link></li>
                <li><Link to="/wishlist" className="hover:text-ink">Saved items</Link></li>
                <li><Link to="/cart" className="hover:text-ink">Shopping cart</Link></li>
                <li><Link to="/login" className="hover:text-ink">Sign in</Link></li>
              </ul>
            </div>
          </div>

          <section aria-labelledby="customer-care-title" className="rounded-lg border border-border bg-surface-muted p-5 sm:col-span-2 lg:col-span-4">
            <h3 id="customer-care-title" className="text-xs font-semibold uppercase tracking-[0.14em] text-ink">
              Customer care
            </h3>
            <div className="mt-4 space-y-3 text-sm text-ink-muted">
              <p>Orders &amp; delivery</p>
              <a className="inline-flex items-center gap-2 font-medium text-ink hover:text-accent" href="mailto:orders@shopeasy.in">
                <Mail className="h-4 w-4" aria-hidden="true" />
                orders@shopeasy.in
              </a>
              <p className="pt-1">Returns &amp; general help</p>
              <a className="inline-flex items-center gap-2 font-medium text-ink hover:text-accent" href="mailto:care@shopeasy.in">
                <Mail className="h-4 w-4" aria-hidden="true" />
                care@shopeasy.in
              </a>
              <p className="flex items-center gap-2 pt-1">
                <Phone className="h-4 w-4" aria-hidden="true" />
                Helpline: <span className="font-semibold text-ink">1123xxxx</span>
              </p>
            </div>
          </section>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6 text-xs text-ink-muted">
          <p>© {new Date().getFullYear()} ShopEasy. Thoughtful pieces for everyday living.</p>
        </div>
      </div>
    </footer>
  );
});
