export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;

  constructor(message: string, status = 500, code?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export interface RequestConfig extends Omit<RequestInit, "body"> {
  body?: unknown;
  timeoutMs?: number;
  skipAuthRefresh?: boolean;
}

const DEFAULT_BASE_URL =
  (import.meta as { env?: { VITE_API_BASE_URL?: string } }).env
    ?.VITE_API_BASE_URL ?? "/api";
const DEFAULT_TIMEOUT_MS = 12_000;

let accessToken: string | null = null;
let refreshInFlight: Promise<string | null> | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function getAccessToken(): string | null {
  return accessToken;
}

async function refreshAccessToken(): Promise<string | null> {
  if (refreshInFlight) return refreshInFlight;

  refreshInFlight = fetch(`${DEFAULT_BASE_URL}/auth/refresh`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
  })
    .then(async (res) => {
      if (!res.ok) {
        accessToken = null;
        return null;
      }
      const data = (await res.json()) as { accessToken?: string };
      accessToken = data.accessToken ?? null;
      return accessToken;
    })
    .catch(() => {
      accessToken = null;
      return null;
    })
    .finally(() => {
      refreshInFlight = null;
    });

  return refreshInFlight;
}

/**
 * Shared typed HTTP client wired for Phase 2 backend integration.
 * Features timeout control, AbortSignal forwarding, in-memory Bearer auth,
 * httpOnly refresh cookie support, and single-flight 401 refresh retry.
 */
export async function apiRequest<TResponse>(
  endpoint: string,
  config: RequestConfig = {},
): Promise<TResponse> {
  const {
    body,
    headers,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    signal,
    skipAuthRefresh = false,
    ...rest
  } = config;

  const execute = async (tokenOverride?: string | null): Promise<Response> => {
    const controller = new AbortController();
    const timeoutId = globalThis.setTimeout(
      () => controller.abort(),
      timeoutMs,
    );
    const abortFromCaller = () => controller.abort();
    signal?.addEventListener("abort", abortFromCaller, { once: true });

    const activeToken =
      tokenOverride !== undefined ? tokenOverride : accessToken;

    try {
      return await fetch(`${DEFAULT_BASE_URL}${endpoint}`, {
        ...rest,
        credentials: "include",
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          ...(activeToken ? { Authorization: `Bearer ${activeToken}` } : {}),
          ...headers,
        },
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
    } finally {
      globalThis.clearTimeout(timeoutId);
      signal?.removeEventListener("abort", abortFromCaller);
    }
  };

  let response = await execute();

  if (response.status === 401 && !skipAuthRefresh) {
    const refreshedToken = await refreshAccessToken();
    if (refreshedToken) {
      response = await execute(refreshedToken);
    }
  }

  const contentType = response.headers.get("content-type") ?? "";
  const payload = contentType.includes("application/json")
    ? await response.json()
    : null;

  if (!response.ok) {
    throw new ApiError(
      payload?.message ?? `Request failed with status ${response.status}`,
      response.status,
      payload?.code,
    );
  }

  return payload as TResponse;
}
