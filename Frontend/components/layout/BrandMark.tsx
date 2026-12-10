import { memo } from "react";
import { cn } from "@/utils/cn";

export interface BrandMarkProps {
  tone?: "dark" | "light";
  showTagline?: boolean;
  className?: string;
}

export const BrandMark = memo(function BrandMark({
  tone = "dark",
  showTagline = false,
  className,
}: BrandMarkProps) {
  const isLight = tone === "light";

  return (
    <div
      className={cn("inline-flex items-center gap-3 select-none", className)}
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-lg border text-sm font-semibold tracking-tight transition-transform duration-200",
          isLight
            ? "border-white/25 bg-white/10 text-white backdrop-blur-xs"
            : "border-ink/15 bg-ink text-canvas",
        )}
      >
        <svg
          viewBox="0 0 24 24"
          className="h-4 w-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 6.5 12 18.5 19 6.5" />
          <path d="M8.5 6.5h7" opacity="0.55" />
        </svg>
      </span>

      <div className="flex flex-col">
        <span
          className={cn(
            "font-display text-[22px] font-semibold leading-none tracking-[0.14em]",
            isLight ? "text-white" : "text-ink",
          )}
        >
          SHOPEASY
        </span>
        {showTagline && (
          <span
            className={cn(
              "mt-1 text-[10px] font-medium uppercase tracking-[0.22em]",
              isLight ? "text-white/65" : "text-ink-muted",
            )}
          >
            Everyday living, considered
          </span>
        )}
      </div>
    </div>
  );
});
