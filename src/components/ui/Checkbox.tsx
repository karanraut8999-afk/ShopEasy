import {
  forwardRef,
  memo,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { Check } from "lucide-react";
import { cn } from "@/utils/cn";

export interface CheckboxProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type"
> {
  label: ReactNode;
  description?: string;
}

const CheckboxBase = forwardRef<HTMLInputElement, CheckboxProps>(
  function Checkbox(
    { id, label, description, className, disabled, ...rest },
    ref,
  ) {
    const generatedId = useId();
    const fieldId = id ?? generatedId;

    return (
      <label
        htmlFor={fieldId}
        className={cn(
          "group inline-flex items-start gap-2.5 select-none",
          disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer",
          className,
        )}
      >
        <span className="relative mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center">
          <input
            ref={ref}
            id={fieldId}
            type="checkbox"
            disabled={disabled}
            className="peer sr-only"
            {...rest}
          />
          <span
            aria-hidden="true"
            className={cn(
              "flex h-4 w-4 items-center justify-center rounded-[4px] border border-border-strong bg-surface transition-all duration-150",
              "group-hover:border-ink/60",
              "peer-checked:border-ink peer-checked:bg-ink",
              "peer-focus-visible:ring-2 peer-focus-visible:ring-ink peer-focus-visible:ring-offset-2",
            )}
          />
          <Check
            aria-hidden="true"
            strokeWidth={2.75}
            className="pointer-events-none absolute h-3 w-3 text-canvas opacity-0 transition-opacity duration-100 peer-checked:opacity-100"
          />
        </span>

        <span className="flex flex-col">
          <span className="text-[13px] leading-snug text-ink">{label}</span>
          {description && (
            <span className="text-xs text-ink-muted">{description}</span>
          )}
        </span>
      </label>
    );
  },
);

export const Checkbox = memo(CheckboxBase);
