import { memo } from "react";
import { cn } from "@/utils/cn";
import type { ArtworkKind, ProductImage } from "../types/product.types";

export interface ProductVisualProps {
  artwork: ArtworkKind;
  accentHex?: string;
  backdrop?: string;
  image?: ProductImage;
  angle?: "front" | "detail" | "silhouette";
  className?: string;
}

function renderArtworkSvg(artwork: ArtworkKind, color: string) {
  switch (artwork) {
    case "carafe":
      return (
        <g stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <ellipse
            cx="60"
            cy="28"
            rx="14"
            ry="4.5"
            fill={color}
            fillOpacity="0.22"
          />
          <path
            d="M46 28c0 12-12 21-12 42 0 14 11 22 26 22s26-8 26-22c0-21-12-30-12-42"
            fill={color}
            fillOpacity="0.32"
          />
          <path d="M40 72c6 3.5 13 5 20 5s14-1.5 20-5" opacity="0.45" />
        </g>
      );
    case "lamp":
      return (
        <g stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path
            d="M34 52c0-15 11-26 26-26s26 11 26 26H34Z"
            fill={color}
            fillOpacity="0.35"
          />
          <line x1="60" y1="52" x2="60" y2="86" />
          <ellipse
            cx="60"
            cy="88"
            rx="18"
            ry="4.5"
            fill={color}
            fillOpacity="0.25"
          />
        </g>
      );
    case "throw":
      return (
        <g
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect
            x="28"
            y="34"
            width="64"
            height="50"
            rx="8"
            fill={color}
            fillOpacity="0.28"
          />
          <path d="M28 52h64M28 66h64" opacity="0.45" />
          <path d="M36 84v7M48 84v7M60 84v7M72 84v7M84 84v7" />
        </g>
      );
    case "kettle":
      return (
        <g stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path d="M38 46h40l5 36H33l5-36Z" fill={color} fillOpacity="0.32" />
          <path d="M46 46c0-6 6-10 12-10s12 4 12 10" />
          <path d="M78 55c11 0 16 6 16 14s-6 12-12 12" />
          <path d="M36 62 21 48" />
        </g>
      );
    case "vase":
      return (
        <g stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path
            d="M49 26h22l-4 18c8 7 13 15 13 26 0 12-9 20-20 20s-20-8-20-20c0-11 5-19 13-26l-4-18Z"
            fill={color}
            fillOpacity="0.34"
          />
          <line x1="49" y1="26" x2="71" y2="26" />
        </g>
      );
    case "tray":
      return (
        <g stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <ellipse
            cx="60"
            cy="64"
            rx="38"
            ry="16"
            fill={color}
            fillOpacity="0.32"
          />
          <ellipse cx="60" cy="61" rx="30" ry="11" opacity="0.45" />
          <circle cx="48" cy="56" r="6" fill={color} fillOpacity="0.45" />
          <circle cx="67" cy="59" r="8" fill={color} fillOpacity="0.25" />
        </g>
      );
    case "mug":
      return (
        <g stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path
            d="M36 42h40v34c0 9-8 14-20 14s-20-5-20-14V42Z"
            fill={color}
            fillOpacity="0.34"
          />
          <path d="M76 48c10 0 14 5 14 12s-4 12-14 12" />
          <ellipse cx="56" cy="42" rx="20" ry="4" opacity="0.6" />
        </g>
      );
    case "incense":
      return (
        <g stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path
            d="M26 78h68c-4 8-14 12-34 12s-30-4-34-12Z"
            fill={color}
            fillOpacity="0.35"
          />
          <line x1="44" y1="78" x2="74" y2="38" />
          <path d="M76 32c3-5-2-9 2-14" opacity="0.55" />
        </g>
      );
    case "chair":
      return (
        <g
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M38 30h44v26H38z" fill={color} fillOpacity="0.28" />
          <path d="M34 56h52l4 10H30l4-10Z" fill={color} fillOpacity="0.4" />
          <line x1="36" y1="66" x2="33" y2="92" />
          <line x1="84" y1="66" x2="87" y2="92" />
        </g>
      );
    case "journal":
      return (
        <g stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <rect
            x="36"
            y="26"
            width="48"
            height="68"
            rx="4"
            fill={color}
            fillOpacity="0.3"
          />
          <line x1="46" y1="26" x2="46" y2="94" opacity="0.5" />
          <rect x="54" y="42" width="20" height="10" rx="1.5" opacity="0.55" />
        </g>
      );
  }
}

export const ProductVisual = memo(function ProductVisual({
  artwork,
  accentHex = "#9c563f",
  backdrop = "#efe9e0",
  image,
  angle = "front",
  className,
}: ProductVisualProps) {
  const scaleClass =
    angle === "detail"
      ? "scale-125 translate-y-2"
      : angle === "silhouette"
        ? "scale-90 -rotate-3"
        : "scale-100";

  const artworkIsUrl =
    typeof artwork === "string" &&
    (artwork.startsWith("http://") ||
      artwork.startsWith("https://") ||
      artwork.startsWith("data:image/") ||
      artwork.startsWith("/"));

  return (
    <div
      className={cn(
        "relative flex h-full w-full items-center justify-center overflow-hidden select-none",
        className,
      )}
      style={{
        background: `radial-gradient(circle at 30% 25%, #ffffffaa, transparent 60%), ${backdrop}`,
      }}
    >
      {image || artworkIsUrl ? (
        <img
          src={image?.src ?? artwork}
          alt={image?.alt ?? "Product image"}
          className="h-full w-full object-cover"
          loading="lazy"
        />
      ) : (
      <svg
        viewBox="0 0 120 120"
        className={cn(
          "h-3/4 w-3/4 text-ink transition-transform duration-500 ease-out",
          scaleClass,
        )}
        fill="none"
        aria-hidden="true"
      >
        {renderArtworkSvg(artwork, accentHex)}
      </svg>
      )}
    </div>
  );
});
