import {
  forwardRef,
  memo,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { cn } from "@/utils/cn";
import { FormField } from "./FormField";

export interface InputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "size"
> {
  label?: string;
  labelExtra?: ReactNode;
  hint?: string;
  error?: string;
  leftAdornment?: ReactNode;
  rightAdornment?: ReactNode;
  containerClassName?: string;
  inputSize?: "md" | "lg";
}

const INPUT_SIZE_CLASSES: Record<
  NonNullable<InputProps["inputSize"]>,
  string
> = {
  md: "h-11 text-sm",
  lg: "h-12 text-[15px]",
};

const InputBase = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    id,
    label,
    labelExtra,
    hint,
    error,
    required,
    leftAdornment,
    rightAdornment,
    containerClassName,
    inputSize = "md",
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
        {leftAdornment && (
          <span
            className="pointer-events-none absolute left-3.5 inline-flex items-center text-ink-subtle"
            aria-hidden="true"
          >
            {leftAdornment}
          </span>
        )}

        <input
          ref={ref}
          id={fieldId}
          required={required}
          disabled={disabled}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy}
          className={cn(
            "w-full rounded-lg border bg-surface px-3.5 text-ink placeholder:text-ink-subtle",
            "transition-colors duration-150",
            "focus:outline-none focus:ring-2 focus:ring-ink/10 focus:border-ink",
            "disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-ink-muted",
            error
              ? "border-danger focus:border-danger focus:ring-danger/15"
              : "border-border hover:border-border-strong",
            INPUT_SIZE_CLASSES[inputSize],
            Boolean(leftAdornment) && "pl-10",
            Boolean(rightAdornment) && "pr-11",
            className,
          )}
          {...rest}
        />

        {rightAdornment && (
          <span className="absolute right-2.5 inline-flex items-center">
            {rightAdornment}
          </span>
        )}
      </div>
    </FormField>
  );
});

export const Input = memo(InputBase);
