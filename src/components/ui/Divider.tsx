import { memo } from "react";
import { cn } from "@/utils/cn";

export interface DividerProps {
  label?: string;
  className?: string;
}

export const Divider = memo(function Divider({
  label,
  className,
}: DividerProps) {
  if (!label) {
    return <hr className={cn("border-0 border-t border-border", className)} />;
  }

  return (
    <div
      role="separator"
      aria-label={label}
      className={cn("relative flex items-center py-1", className)}
    >
      <div className="grow border-t border-border" />
      <span className="mx-3 shrink-0 text-[11px] font-medium uppercase tracking-[0.14em] text-ink-subtle">
        {label}
      </span>
      <div className="grow border-t border-border" />
    </div>
  );
});
