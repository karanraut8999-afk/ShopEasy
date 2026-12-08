import { memo, type ReactNode } from "react";
import { ShieldCheck } from "lucide-react";
import { BrandMark } from "./BrandMark";

export interface SplitAuthLayoutProps {
  title: string;
  subtitle: string;
  aside: ReactNode;
  footer?: ReactNode;
  topAction?: ReactNode;
  children: ReactNode;
}

/**
 * Reusable split-screen authentication layout for Login, Sign Up,
 * Forgot Password, and Two-Factor verification flows.
 */
export const SplitAuthLayout = memo(function SplitAuthLayout({
  title,
  subtitle,
  aside,
  footer,
  topAction,
  children,
}: SplitAuthLayoutProps) {
  return (
    <div className="min-h-dvh w-full bg-canvas lg:grid lg:grid-cols-12">
      {/* Editorial brand showcase panel (visible on desktop) */}
      <aside
        aria-label="Storefront highlights"
        className="relative hidden overflow-hidden bg-[#191613] text-canvas lg:col-span-6 lg:flex lg:flex-col xl:col-span-7"
      >
        {aside}
      </aside>

      {/* Primary authentication column */}
      <main className="relative flex min-h-dvh flex-col justify-between px-5 py-6 sm:px-10 sm:py-8 lg:col-span-6 xl:col-span-5">
        {/* Top navigation bar */}
        <header className="flex items-center justify-between">
          <a
            href="#top"
            aria-label="ShopEasy home"
            className="rounded-md focus-visible:outline-offset-4 lg:invisible"
          >
            <BrandMark showTagline />
          </a>
          {topAction}
        </header>

        {/* Centered form container */}
        <div className="mx-auto my-auto w-full max-w-[410px] py-8 animate-fade-slide-up">
          <div className="mb-7">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-accent">
              Atelier Account
            </p>
            <h1 className="font-display text-4xl font-semibold tracking-tight text-ink sm:text-[42px] sm:leading-[1.08]">
              {title}
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
              {subtitle}
            </p>
          </div>

          {children}

          {footer && <div className="mt-6 text-center text-sm">{footer}</div>}
        </div>

        {/* Subtle trust & privacy footer */}
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-4 text-xs text-ink-muted">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck
              className="h-3.5 w-3.5 text-success"
              aria-hidden="true"
            />
            256-bit TLS encrypted checkout
          </span>
          <div className="flex items-center gap-4">
            <a href="#privacy" className="transition-colors hover:text-ink">
              Privacy
            </a>
            <a href="#terms" className="transition-colors hover:text-ink">
              Terms
            </a>
          </div>
        </footer>
      </main>
    </div>
  );
});
