import { memo } from "react";
import { ArrowUpRight, PackageCheck, Sparkles, Truck } from "lucide-react";
import { BrandMark } from "@/components/layout";
import { formatCurrency } from "@/features/cart/utils/cartMath";

const MEMBER_PERKS = [
  {
    icon: Sparkles,
    label: "48-hour early access to seasonal drops",
  },
  {
    icon: Truck,
    label: "Complimentary express carbon-neutral shipping",
  },
  {
    icon: PackageCheck,
    label: "Instant order tracking & 30-day home trials",
  },
] as const;

/**
 * Editorial showcase panel for the desktop auth view.
 * Zero external image fetches -> zero layout shift and instant first paint.
 */
export const ShowcasePanel = memo(function ShowcasePanel() {
  return (
    <div className="relative flex h-full w-full flex-col justify-between p-10 xl:p-14">
      {/* Layered warm architectural gradients */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 82% 18%, rgba(156, 86, 63, 0.34), transparent 46%), radial-gradient(circle at 18% 84%, rgba(214, 178, 138, 0.18), transparent 52%), linear-gradient(160deg, #1b1714 0%, #14110f 100%)",
        }}
      />

      {/* Subtle architectural grid lines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
          backgroundSize: "56px 56px",
        }}
      />

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between">
        <BrandMark tone="light" showTagline />
        <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-medium tracking-[0.14em] text-white/80 uppercase backdrop-blur-xs">
          Winter Capsule &apos;26
        </span>
      </div>

      {/* Center visual centerpiece */}
      <div className="relative z-10 my-auto max-w-lg py-10">
        <p className="mb-3 text-xs font-medium uppercase tracking-[0.24em] text-[#d9a68f]">
          Designed for Everyday Rituals
        </p>
        <h2 className="font-display text-4xl font-medium leading-[1.08] tracking-tight text-white xl:text-5xl">
          Crafted objects for a slower, tactile home.
        </h2>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-white/70">
          Sign in to manage your curated wishlist, unlock private archive
          releases, and check out in seconds across all devices.
        </p>

        {/* Featured Editorial Product Vignette Card */}
        <div className="mt-8 rounded-2xl border border-white/12 bg-white/[0.06] p-5 backdrop-blur-md transition-transform duration-300 hover:-translate-y-0.5 animate-subtle-float">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {/* Minimalist ceramic/linen sculptural SVG thumbnail */}
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#e7ddd1] to-[#c7b39e] text-[#221c18] shadow-inner">
                <svg
                  viewBox="0 0 48 48"
                  className="h-10 w-10"
                  fill="none"
                  aria-hidden="true"
                >
                  <ellipse
                    cx="24"
                    cy="14"
                    rx="8"
                    ry="2.6"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  />
                  <path
                    d="M16 14c0 5-5 9-5 17 0 5.5 4.8 9 13 9s13-3.5 13-9c0-8-5-12-5-17"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                  <path
                    d="M14.5 31.5c3 1.4 6.2 2.1 9.5 2.1s6.5-.7 9.5-2.1"
                    stroke="currentColor"
                    strokeWidth="1.3"
                    opacity="0.45"
                  />
                </svg>
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-sm bg-[#d9a68f]/20 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#f0c7b4]">
                    Member Exclusive
                  </span>
                  <span className="text-xs text-white/50">No. 042</span>
                </div>
                <p className="mt-1 font-display text-xl font-medium text-white">
                  Koto Stoneware Carafe
                </p>
                <p className="text-xs text-white/65">
                  Hand-thrown raw stoneware · Matte ochre glaze
                </p>
              </div>
            </div>

            <div className="hidden text-right sm:block">
              <span className="block text-sm font-semibold text-white">
                {formatCurrency(149_900)}
              </span>
              <span className="mt-1 inline-flex items-center gap-0.5 text-[11px] text-white/60">
                In stock <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom perks */}
      <ul className="relative z-10 grid gap-2.5 border-t border-white/10 pt-6 text-xs text-white/75 sm:grid-cols-3 sm:gap-4">
        {MEMBER_PERKS.map(({ icon: Icon, label }) => (
          <li key={label} className="flex items-start gap-2">
            <Icon
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#d9a68f]"
              aria-hidden="true"
            />
            <span className="leading-snug">{label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
});
