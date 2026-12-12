import { memo, useEffect, useId, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "@/utils/cn";

export interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  side?: "left" | "right";
  size?: "sm" | "md" | "lg";
  footer?: ReactNode;
  children: ReactNode;
}

const SIZE_CLASSES: Record<NonNullable<DrawerProps["size"]>, string> = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
};

/**
 * Reusable accessible slide-over drawer.
 * Shared by CartDrawer, MobileNavDrawer, and Catalog FilterSheet.
 */
export const Drawer = memo(function Drawer({
  isOpen,
  onClose,
  title,
  subtitle,
  side = "right",
  size = "md",
  footer,
  children,
}: DrawerProps) {
  const titleId = useId();

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-ink/45 backdrop-blur-[2px] transition-opacity"
      />

      {/* Panel */}
      <div
        className={cn(
          "relative z-10 flex h-full w-full flex-col border-border bg-canvas/60 text-ink shadow-2xl backdrop-blur-xl",
          SIZE_CLASSES[size],
          side === "right" ? "ml-auto" : "mr-auto",
        )}
      >
        <header className="flex items-start justify-between gap-4 border-b border-border bg-surface/70 px-5 py-4 sm:px-6">
          <div>
            <h2
              id={titleId}
              className="font-display text-2xl font-semibold tracking-tight text-ink"
            >
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 text-xs text-ink-muted">{subtitle}</p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title}`}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-surface/90 text-ink transition-colors hover:bg-surface-muted cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto bg-surface/35 px-5 py-5 sm:px-6">
          {children}
        </div>

        {footer && (
          <footer className="border-t border-border bg-surface/85 px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6">
            {footer}
          </footer>
        )}
      </div>
    </div>,
    document.body,
  );
});
