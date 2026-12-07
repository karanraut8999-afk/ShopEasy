import { memo, useId, type ReactNode } from "react";
import { cn } from "@/utils/cn";

export interface TabItem<TId extends string = string> {
  id: TId;
  label: string;
  badge?: string | number;
  icon?: ReactNode;
}

export interface TabsProps<TId extends string = string> {
  items: readonly TabItem<TId>[];
  activeId: TId;
  onChange: (id: TId) => void;
  className?: string;
}

function TabsBase<TId extends string = string>({
  items,
  activeId,
  onChange,
  className,
}: TabsProps<TId>) {
  const baseId = useId();

  return (
    <div
      role="tablist"
      className={cn(
        "flex items-center gap-1 overflow-x-auto border-b border-border",
        className,
      )}
    >
      {items.map((item) => {
        const isActive = item.id === activeId;
        return (
          <button
            key={item.id}
            id={`${baseId}-tab-${item.id}`}
            role="tab"
            type="button"
            aria-selected={isActive}
            onClick={() => onChange(item.id)}
            className={cn(
              "relative inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition-colors cursor-pointer",
              isActive
                ? "border-ink text-ink"
                : "border-transparent text-ink-muted hover:text-ink",
            )}
          >
            {item.icon && (
              <span className="inline-flex shrink-0">{item.icon}</span>
            )}
            <span>{item.label}</span>
            {item.badge !== undefined && (
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[11px] leading-none tabular-nums",
                  isActive
                    ? "bg-ink text-canvas"
                    : "bg-surface-muted text-ink-muted",
                )}
              >
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export const Tabs = memo(TabsBase) as typeof TabsBase;
