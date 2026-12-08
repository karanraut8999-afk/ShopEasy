import { memo, useCallback } from "react";
import { Minus, Plus } from "lucide-react";
import { cn } from "@/utils/cn";

export interface QuantityStepperProps {
  value: number;
  min?: number;
  max?: number;
  disabled?: boolean;
  size?: "sm" | "md";
  onChange: (nextValue: number) => void;
  className?: string;
  label?: string;
}

export const QuantityStepper = memo(function QuantityStepper({
  value,
  min = 1,
  max = 99,
  disabled = false,
  size = "md",
  onChange,
  className,
  label = "Quantity",
}: QuantityStepperProps) {
  const handleDecrement = useCallback(() => {
    if (value > min) onChange(value - 1);
  }, [min, onChange, value]);

  const handleIncrement = useCallback(() => {
    if (value < max) onChange(value + 1);
  }, [max, onChange, value]);

  const btnSize = size === "sm" ? "h-7 w-7" : "h-9 w-9";

  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        "inline-flex items-center rounded-lg border border-border-strong bg-surface select-none",
        disabled && "opacity-55",
        className,
      )}
    >
      <button
        type="button"
        onClick={handleDecrement}
        disabled={disabled || value <= min}
        aria-label="Decrease quantity"
        className={cn(
          "inline-flex items-center justify-center text-ink transition-colors hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer rounded-l-lg",
          btnSize,
        )}
      >
        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
      </button>

      <span
        aria-live="polite"
        className={cn(
          "min-w-8 text-center font-medium tabular-nums text-ink",
          size === "sm" ? "text-xs" : "text-sm",
        )}
      >
        {value}
      </span>

      <button
        type="button"
        onClick={handleIncrement}
        disabled={disabled || value >= max}
        aria-label="Increase quantity"
        className={cn(
          "inline-flex items-center justify-center text-ink transition-colors hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer rounded-r-lg",
          btnSize,
        )}
      >
        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
});
