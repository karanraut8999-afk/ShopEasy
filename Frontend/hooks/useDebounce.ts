import { useEffect, useState } from "react";

/**
 * Debounces rapidly changing values (e.g. search queries, price sliders)
 * to avoid excessive filtering or network requests.
 */
export function useDebounce<T>(value: T, delayMs = 250): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = globalThis.setTimeout(() => {
      setDebounced(value);
    }, delayMs);

    return () => {
      globalThis.clearTimeout(timer);
    };
  }, [value, delayMs]);

  return debounced;
}
