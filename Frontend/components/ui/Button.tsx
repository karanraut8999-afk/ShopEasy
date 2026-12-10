import {
  forwardRef,
  memo,
  type ButtonHTMLAttributes,
  type ReactNode,
} from "react";
import { cn } from "@/utils/cn";
import { Spinner } from "./Spinner";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "link";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  loadingText?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-accent text-white hover:bg-accent-hover active:bg-[#4f0010] shadow-xs border border-transparent",
  secondary:
    "bg-ink text-canvas hover:bg-[#0a3543] active:bg-[#051d26] shadow-xs border border-transparent",
  outline:
    "bg-surface text-ink border border-border-strong hover:bg-surface-muted hover:border-ink/40 active:bg-[#ebe5dc]",
  ghost:
    "bg-transparent text-ink hover:bg-surface-muted active:bg-[#ebe5dc] border border-transparent",
  link: "bg-transparent text-ink underline underline-offset-4 decoration-border-strong hover:decoration-ink p-0 h-auto border-none",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-xs tracking-wide",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-6 text-[15px]",
};

const ButtonBase = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "primary",
    size = "md",
    isLoading = false,
    loadingText,
    leftIcon,
    rightIcon,
    fullWidth = false,
    disabled,
    className,
    type = "button",
    children,
    ...rest
  },
  ref,
) {
  const isDisabled = Boolean(disabled || isLoading);
  const isLink = variant === "link";

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={isLoading || undefined}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-md font-medium transition-all duration-150 select-none",
        "cursor-pointer disabled:cursor-not-allowed disabled:opacity-55",
        "active:scale-[0.99] disabled:active:scale-100",
        !isLink && SIZE_CLASSES[size],
        VARIANT_CLASSES[variant],
        fullWidth && "w-full",
        className,
      )}
      {...rest}
    >
      {isLoading ? (
        <>
          <Spinner size="sm" label={loadingText ?? "Processing"} />
          <span>{loadingText ?? children}</span>
        </>
      ) : (
        <>
          {leftIcon && <span className="inline-flex shrink-0">{leftIcon}</span>}
          <span>{children}</span>
          {rightIcon && (
            <span className="inline-flex shrink-0">{rightIcon}</span>
          )}
        </>
      )}
    </button>
  );
});

export const Button = memo(ButtonBase);
