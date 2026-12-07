import { useCallback, useEffect, useRef, useState } from "react";
import { queryCache } from "@/services/cache";

export interface UseQueryOptions {
  enabled?: boolean;
  staleTimeMs?: number;
}

export interface UseQueryResult<T> {
  data: T | undefined;
  isLoading: boolean;
  isFetching: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

/**
 * Stale-while-revalidate hook backed by `queryCache`.
 * Returns cached data immediately on revisit while refreshing in the background if stale.
 */
export function useQuery<T>(
  key: string,
  fetcher: () => Promise<T>,
  options: UseQueryOptions = {},
): UseQueryResult<T> {
  const { enabled = true, staleTimeMs = 60_000 } = options;

  const cached = queryCache.get<T>(key);
  const [data, setData] = useState<T | undefined>(cached?.data);
  const [isLoading, setIsLoading] = useState<boolean>(enabled && !cached);
  const [isFetching, setIsFetching] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);

  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const runFetch = useCallback(
    async (force = false) => {
      if (!enabled) return;
      if (force) {
        queryCache.invalidate(key);
      }

      const currentCached = queryCache.get<T>(key);
      if (currentCached) {
        setData(currentCached.data);
        setIsLoading(false);
      } else {
        setIsLoading(true);
      }

      setIsFetching(true);
      setError(null);

      try {
        const result = await queryCache.fetch(
          key,
          () => fetcherRef.current(),
          staleTimeMs,
        );
        setData(result);
      } catch (err) {
        setError(err instanceof Error ? err : new Error("Failed to load data"));
      } finally {
        setIsLoading(false);
        setIsFetching(false);
      }
    },
    [enabled, key, staleTimeMs],
  );

  useEffect(() => {
    void runFetch(false);
  }, [runFetch]);

  useEffect(() => {
    return queryCache.subscribe(key, () => {
      const updated = queryCache.get<T>(key);
      if (updated) setData(updated.data);
    });
  }, [key]);

  const refetch = useCallback(() => runFetch(true), [runFetch]);

  return { data, isLoading, isFetching, error, refetch };
}
