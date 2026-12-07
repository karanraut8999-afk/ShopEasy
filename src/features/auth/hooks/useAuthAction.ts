import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError } from "@/services/api.client";

/**
 * Reusable async auth executor with automatic AbortController cancellation
 * on unmount or re-invocation, preventing stale state updates and race conditions.
 */
export function useAuthAction<TArgs extends unknown[], TResult>(
  action: (...args: [...TArgs, AbortSignal]) => Promise<TResult>,
) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  const actionRef = useRef(action);
  actionRef.current = action;

  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const execute = useCallback(
    async (...args: TArgs): Promise<TResult | null> => {
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setError(null);
      setIsPending(true);

      try {
        return await actionRef.current(...args, controller.signal);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return null;
        }
        const message =
          err instanceof ApiError
            ? err.message
            : "Unable to complete sign in right now. Please try again.";
        setError(message);
        return null;
      } finally {
        if (abortControllerRef.current === controller) {
          setIsPending(false);
        }
      }
    },
    [],
  );

  return {
    execute,
    error,
    isPending,
    clearError,
  };
}
