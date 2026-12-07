import { memo, useState, type ReactNode } from "react";
import { cn } from "@/utils/cn";

export interface OptimizedImageProps {
  src?: string;
  alt: string;
  aspectClassName?: string;
  className?: string;
  priority?: boolean;
  fallback?: ReactNode;
}

/**
 * Zero-CLS media container with lazy loading, async decoding,
 * fade-in transition, and graceful fallback visual.
 */
export const OptimizedImage = memo(function OptimizedImage({
  src,
  alt,
  aspectClassName = "aspect-[4/5]",
  className,
  priority = false,
  fallback,
}: OptimizedImageProps) {
  const [status, setStatus] = useState<"loading" | "loaded" | "error">(
    src ? "loading" : "error",
  );

  return (
    <div
      className={cn(
        "relative overflow-hidden bg-surface-muted",
        aspectClassName,
        className,
      )}
    >
      {src && status !== "error" ? (
        <>
          {status === "loading" && (
            <div
              aria-hidden="true"
              className="absolute inset-0 animate-pulse bg-surface-muted"
            />
          )}
          <img
            src={src}
            alt={alt}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            onLoad={() => setStatus("loaded")}
            onError={() => setStatus("error")}
            className={cn(
              "h-full w-full object-cover transition-opacity duration-300",
              status === "loaded" ? "opacity-100" : "opacity-0",
            )}
          />
        </>
      ) : (
        <div
          role="img"
          aria-label={alt}
          className="flex h-full w-full items-center justify-center"
        >
          {fallback}
        </div>
      )}
    </div>
  );
});
