import {
  forwardRef,
  memo,
  useId,
  type SelectHTMLAttributes,
  type ReactNode,
} from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/utils/cn";
import { FormField } from "./FormField";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends Omit<
  SelectHTMLAttributes<HTMLSelectElement>,
  "size"
> {
  label?: string;
  labelExtra?: ReactNode;
  hint?: string;
  error?: string;
  options: readonly SelectOption[];
  placeholder?: string;
  containerClassName?: string;
  selectSize?: "sm" | "md";
}

const SIZE_CLASSES: Record<NonNullable<SelectProps["selectSize"]>, string> = {
  sm: "h-9 text-xs",
  md: "h-11 text-sm",
};

const SelectBase = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  {
    id,
    label,
    labelExtra,
    hint,
    error,
    required,
    options,
    placeholder,
    containerClassName,
    selectSize = "md",
    className,
    disabled,
    ...rest
  },
  ref,
) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const describedBy = error
    ? `${fieldId}-error`
    : hint
      ? `${fieldId}-hint`
      : undefined;

  return (
    <FormField
      id={fieldId}
      label={label}
      labelExtra={labelExtra}
      hint={hint}
      error={error}
      required={required}
      className={containerClassName}
    >
      <div className="relative flex items-center">
        <select
          ref={ref}
          id={fieldId}
          required={required}
          disabled={disabled}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy}
          className={cn(
            "w-full appearance-none rounded-lg border bg-surface pl-3.5 pr-9 text-ink transition-colors duration-150",
            "focus:outline-none focus:ring-2 focus:ring-ink/10 focus:border-ink",
            "disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-ink-muted",
            error
              ? "border-danger focus:border-danger focus:ring-danger/15"
              : "border-border hover:border-border-strong",
            SIZE_CLASSES[selectSize],
            className,
          )}
          {...rest}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value} disabled={opt.disabled}>
              {opt.label}
            </option>
          ))}
        </select>

        <ChevronDown
          className="pointer-events-none absolute right-3 h-4 w-4 text-ink-muted"
          aria-hidden="true"
        />
      </div>
    </FormField>
  );
});

export const Select = memo(SelectBase);
