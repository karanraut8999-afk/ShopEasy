import { memo, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Button, Input, useToast } from "@/components/ui";
import { BrandMark } from "./BrandMark";

export const Footer = memo(function Footer() {
  const [email, setEmail] = useState("");
  const { notify } = useToast();

  const handleSubscribe = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim().includes("@")) {
      notify({ tone: "error", title: "Please enter a valid email address" });
      return;
    }
    notify({
      tone: "success",
      title: "Welcome to the Atelier Journal",
      description: "You will receive early access to seasonal drops.",
    });
    setEmail("");
  };

  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <BrandMark showTagline />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-muted">
              Thoughtfully crafted homeware, architectural lighting, and natural
              textiles made in small studio runs for enduring everyday rituals.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-4">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-ink">
                Shop
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-ink-muted">
                <li>
                  <Link to="/shop" className="hover:text-ink">
                    All Objects
                  </Link>
                </li>
                <li>
                  <Link to="/shop?category=Ceramics" className="hover:text-ink">
                    Ceramics
                  </Link>
                </li>
                <li>
                  <Link to="/shop?category=Lighting" className="hover:text-ink">
                    Lighting
                  </Link>
                </li>
                <li>
                  <Link to="/shop?category=Textiles" className="hover:text-ink">
                    Textiles
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-ink">
                Account
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-ink-muted">
                <li>
                  <Link to="/account" className="hover:text-ink">
                    My Profile
                  </Link>
                </li>
                <li>
                  <Link to="/wishlist" className="hover:text-ink">
                    Saved Pieces
                  </Link>
                </li>
                <li>
                  <Link to="/cart" className="hover:text-ink">
                    Shopping Bag
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="hover:text-ink">
                    Sign In
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-ink">
                Care
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-ink-muted">
                <li>30-day home trial</li>
                <li>Carbon-neutral delivery</li>
                <li>2-year studio warranty</li>
              </ul>
            </div>
          </div>

          <div className="lg:col-span-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-ink">
              Private Journal
            </h3>
            <p className="mt-3 text-sm text-ink-muted">
              Receive notes on kiln releases and 10% off your first order.
            </p>
            <form onSubmit={handleSubscribe} className="mt-4 flex gap-2">
              <Input
                type="email"
                placeholder="you@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                containerClassName="flex-1"
                aria-label="Newsletter email"
              />
              <Button type="submit" variant="primary">
                Join
              </Button>
            </form>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6 text-xs text-ink-muted">
          <p>
            © {new Date().getFullYear()} ShopEasy. Everyday Shopping, Made
            Simple.
          </p>
          <p>Designed with reusable primitives &amp; high-performance React.</p>
        </div>
      </div>
    </footer>
  );
});
