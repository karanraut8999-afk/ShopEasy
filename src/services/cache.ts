type CacheEntry<T> = {
  data: T;
  timestamp: number;
};

const STORE = new Map<string, CacheEntry<unknown>>();
const IN_FLIGHT = new Map<string, Promise<unknown>>();
const LISTENERS = new Map<string, Set<() => void>>();

const DEFAULT_STALE_TIME_MS = 60_000;

function notifyKey(key: string) {
  const subs = LISTENERS.get(key);
  if (!subs) return;
  subs.forEach((fn) => fn());
}

/**
 * Lightweight stale-while-revalidate query cache with in-flight request deduplication
 * and hover prefetch support. Zero external runtime dependency overhead.
 */
export const queryCache = {
  get<T>(key: string): CacheEntry<T> | undefined {
    return STORE.get(key) as CacheEntry<T> | undefined;
  },

  isStale(key: string, staleTimeMs = DEFAULT_STALE_TIME_MS): boolean {
    const entry = STORE.get(key);
    if (!entry) return true;
    return Date.now() - entry.timestamp > staleTimeMs;
  },

  set<T>(key: string, data: T) {
    STORE.set(key, { data, timestamp: Date.now() });
    notifyKey(key);
  },

  invalidate(keyPrefix: string) {
    for (const key of STORE.keys()) {
      if (key.startsWith(keyPrefix)) {
        STORE.delete(key);
        notifyKey(key);
      }
    }
  },

  subscribe(key: string, listener: () => void): () => void {
    let set = LISTENERS.get(key);
    if (!set) {
      set = new Set();
      LISTENERS.set(key, set);
    }
    set.add(listener);
    return () => {
      set?.delete(listener);
    };
  },

  async fetch<T>(
    key: string,
    fetcher: () => Promise<T>,
    staleTimeMs = DEFAULT_STALE_TIME_MS,
  ): Promise<T> {
    const existing = STORE.get(key) as CacheEntry<T> | undefined;
    if (existing && !this.isStale(key, staleTimeMs)) {
      return existing.data;
    }

    const pending = IN_FLIGHT.get(key) as Promise<T> | undefined;
    if (pending) {
      return pending;
    }

    const request = fetcher()
      .then((data) => {
        this.set(key, data);
        return data;
      })
      .finally(() => {
        IN_FLIGHT.delete(key);
      });

    IN_FLIGHT.set(key, request);
    return request;
  },

  prefetch<T>(
    key: string,
    fetcher: () => Promise<T>,
    staleTimeMs = DEFAULT_STALE_TIME_MS,
  ) {
    if (!this.isStale(key, staleTimeMs) || IN_FLIGHT.has(key)) return;
    void this.fetch(key, fetcher, staleTimeMs).catch(() => {
      // Prefetch failures are non-fatal
    });
  },
};
