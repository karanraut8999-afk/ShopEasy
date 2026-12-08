import { memo, type ReactNode } from "react";
import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import { cn } from "@/utils/cn";

export type AlertTone = "error" | "success" | "info";

export interface AlertProps {
  tone?: AlertTone;
  title?: string;
  children: ReactNode;
  className?: string;
}

const TONE_STYLES: Record<
  AlertTone,
  { container: string; icon: typeof AlertCircle }
> = {
  error: {
    container: "border-danger/25 bg-danger-soft text-danger",
    icon: AlertCircle,
  },
  success: {
    container: "border-success/25 bg-success-soft text-success",
    icon: CheckCircle2,
  },
  info: {
    container: "border-border-strong bg-surface-muted text-ink",
    icon: Info,
  },
};

export const Alert = memo(function Alert({
  tone = "info",
  title,
  children,
  className,
}: AlertProps) {
  const { container, icon: Icon } = TONE_STYLES[tone];

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      aria-live="polite"
      className={cn(
        "flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-xs leading-relaxed animate-fade-slide-up",
        container,
        className,
      )}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="flex flex-col gap-0.5">
        {title && <p className="font-semibold">{title}</p>}
        <div>{children}</div>
      </div>
    </div>
  );
});
