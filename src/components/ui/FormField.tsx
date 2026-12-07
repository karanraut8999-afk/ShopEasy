import { memo, type ReactNode } from "react";
import { cn } from "@/utils/cn";

export interface FormFieldProps {
  id: string;
  label?: string;
  labelExtra?: ReactNode;
  hint?: string;
  error?: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
}

/**
 * Shared accessible wrapper for all form inputs (text, select, textarea, password).
 * Links labels, helper hints, and validation errors via consistent IDs.
 */
export const FormField = memo(function FormField({
  id,
  label,
  labelExtra,
  hint,
  error,
  required,
  className,
  children,
}: FormFieldProps) {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {(label || labelExtra) && (
        <div className="flex items-center justify-between gap-2">
          {label && (
            <label
              htmlFor={id}
              className="text-[13px] font-medium tracking-tight text-ink"
            >
              {label}
              {required && (
                <span className="ml-0.5 text-accent" aria-hidden="true">
                  *
                </span>
              )}
            </label>
          )}
          {labelExtra && <div className="text-xs">{labelExtra}</div>}
        </div>
      )}

      {children}

      {error ? (
        <p
          id={errorId}
          role="alert"
          className="text-xs font-medium text-danger animate-fade-slide-up"
        >
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="text-xs text-ink-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
});
