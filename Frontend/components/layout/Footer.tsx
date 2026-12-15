import { memo } from "react";
import { Link } from "react-router-dom";
import { Mail, Phone } from "lucide-react";
import { BrandMark } from "./BrandMark";

export const Footer = memo(function Footer() {
  return (
    <footer className="border-t border-[#3e342c] bg-[#2c241e] text-[#e7dfd5]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <section className="rounded-xl border border-[#453a31] bg-[#342b24] p-5 sm:col-span-2 xl:col-span-1">
            <div className="[&_span]:text-[#f5efe6] [&_p]:text-[#c8bdb0]">
              <BrandMark showTagline />
            </div>
            <p className="mt-4 max-w-sm text-sm font-medium leading-relaxed text-[#c8bdb0]">
              Thoughtfully crafted homeware, architectural lighting, and natural textiles made in small studio runs for enduring everyday rituals.
            </p>
          </section>

          <section className="rounded-xl border border-[#453a31] bg-[#342b24] p-5">
            <h3 className="text-sm font-bold uppercase tracking-[0.16em] text-[#f5efe6]">
              Shop
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm font-semibold text-[#c8bdb0]">
              <li><Link to="/shop" className="transition-colors hover:text-[#e8a87c]">All collections</Link></li>
              <li><Link to="/shop?category=Ceramics" className="transition-colors hover:text-[#e8a87c]">Ceramics</Link></li>
              <li><Link to="/shop?category=Lighting" className="transition-colors hover:text-[#e8a87c]">Lighting</Link></li>
              <li><Link to="/shop?category=Textiles" className="transition-colors hover:text-[#e8a87c]">Textiles</Link></li>
              <li><Link to="/shop?category=Objects" className="transition-colors hover:text-[#e8a87c]">Home accents</Link></li>
            </ul>
          </section>

          <section className="rounded-xl border border-[#453a31] bg-[#342b24] p-5">
            <h3 className="text-sm font-bold uppercase tracking-[0.16em] text-[#f5efe6]">
              Your account
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm font-semibold text-[#c8bdb0]">
              <li><Link to="/account" className="transition-colors hover:text-[#e8a87c]">Account details</Link></li>
              <li><Link to="/wishlist" className="transition-colors hover:text-[#e8a87c]">Saved items</Link></li>
              <li><Link to="/cart" className="transition-colors hover:text-[#e8a87c]">Shopping cart</Link></li>
              <li><Link to="/login" className="transition-colors hover:text-[#e8a87c]">Sign in</Link></li>
              <li><Link to="/register" className="transition-colors hover:text-[#e8a87c]">Create account</Link></li>
            </ul>
          </section>

          <section aria-labelledby="customer-care-title" className="rounded-xl border border-[#453a31] bg-[#342b24] p-5">
            <h3 id="customer-care-title" className="text-sm font-bold uppercase tracking-[0.14em] text-[#f5efe6]">
              Customer care
            </h3>
            <div className="mt-4 space-y-3 text-sm font-medium text-[#c8bdb0]">
              <p>Orders &amp; delivery</p>
              <a className="inline-flex items-center gap-2 font-medium text-[#f5efe6] hover:text-[#e8a87c]" href="mailto:orders@shopeasy.in">
                <Mail className="h-4 w-4" aria-hidden="true" />
                orders@shopeasy.in
              </a>
              <p className="pt-1">Returns &amp; general help</p>
              <a className="inline-flex items-center gap-2 font-medium text-[#f5efe6] hover:text-[#e8a87c]" href="mailto:care@shopeasy.in">
                <Mail className="h-4 w-4" aria-hidden="true" />
                care@shopeasy.in
              </a>
              <p className="flex items-center gap-2 pt-1">
                <Phone className="h-4 w-4" aria-hidden="true" />
                Helpline: <span className="font-semibold text-[#f5efe6]">1123xxxx</span>
              </p>
            </div>
          </section>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#453a31] pt-6 text-xs text-[#a39688]">
          <p>© {new Date().getFullYear()} ShopEasy. Thoughtful pieces for everyday living.</p>
        </div>
      </div>
    </footer>
  );
});
