import { memo } from "react";
import { Button } from "@/components/ui";
import type { SocialProvider } from "@/services/auth.service";

export interface SocialAuthButtonsProps {
  activeProvider: SocialProvider | null;
  disabled?: boolean;
  onSelectProvider: (provider: SocialProvider) => void;
}

/**
 * Reusable OAuth provider buttons for both Sign In and Create Account screens.
 */
export const SocialAuthButtons = memo(function SocialAuthButtons({
  activeProvider,
  disabled = false,
  onSelectProvider,
}: SocialAuthButtonsProps) {
  const isBusy = activeProvider !== null;

  return (
    <div className="grid grid-cols-2 gap-3">
      <Button
        type="button"
        variant="outline"
        size="md"
        fullWidth
        disabled={disabled || isBusy}
        isLoading={activeProvider === "google"}
        loadingText="Connecting..."
        onClick={() => onSelectProvider("google")}
        leftIcon={
          <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
            <path
              fill="#EA4335"
              d="M12 5c1.6 0 3.1.6 4.2 1.7l3.1-3.1C17.4 1.8 14.9 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5Z"
            />
            <path
              fill="#4285F4"
              d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7Z"
            />
            <path
              fill="#FBBC05"
              d="M5.3 14.8c-.2-.8-.4-1.6-.4-2.8s.1-2 .4-2.8L1.6 6.4C.6 8.2 0 10 0 12s.6 3.8 1.6 5.6l3.7-2.8Z"
            />
            <path
              fill="#34A853"
              d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.8C3.5 20.4 7.4 23 12 23Z"
            />
          </svg>
        }
      >
        Google
      </Button>

      <Button
        type="button"
        variant="outline"
        size="md"
        fullWidth
        disabled={disabled || isBusy}
        isLoading={activeProvider === "apple"}
        loadingText="Connecting..."
        onClick={() => onSelectProvider("apple")}
        leftIcon={
          <svg
            viewBox="0 0 24 24"
            className="h-4 w-4 fill-current"
            aria-hidden="true"
          >
            <path d="M16.36 12.7c0-2.16 1.77-3.2 1.85-3.25-1.01-1.48-2.58-1.68-3.13-1.7-1.32-.14-2.6.78-3.27.78-.69 0-1.72-.76-2.83-.74-1.44.02-2.78.84-3.52 2.13-1.52 2.63-.39 6.51 1.07 8.64.73 1.04 1.58 2.2 2.71 2.16 1.1-.04 1.51-.71 2.84-.71 1.32 0 1.7.71 2.85.68 1.18-.02 1.92-1.06 2.63-2.11.84-1.22 1.18-2.41 1.2-2.47-.03-.01-2.4-.92-2.4-3.42ZM14.2 6.38c.6-.73 1.01-1.74.9-2.75-.87.04-1.93.58-2.55 1.31-.55.64-1.04 1.67-.91 2.66.97.07 1.96-.49 2.56-1.22Z" />
          </svg>
        }
      >
        Apple
      </Button>
    </div>
  );
});
