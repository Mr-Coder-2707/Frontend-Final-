/** Browser-safe API transport. An unset service URL deliberately means disconnected. */
export function normalizeApiBaseUrl(value: string | undefined): string | null {
  const normalized = value?.trim().replace(/\/+$/, "");
  return normalized || null;
}

export const API_BASE_URL = normalizeApiBaseUrl(process.env.NEXT_PUBLIC_API_BASE_URL);

export class ApiError extends Error {
  status: number;
  code: string;
  data: unknown;

  constructor(status: number, code: string, message?: string, data?: unknown) {
    super(message || code);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.data = data;
  }
}

export function isServiceUnavailable(error: unknown): boolean {
  return error instanceof ApiError && (error.status === 0 || error.status === 503);
}

type Options = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  signal?: AbortSignal;
  timeoutMs?: number;
};

const DEFAULT_TIMEOUT_MS = 30_000;

function isAbortError(error: unknown): boolean {
  return error instanceof Error && error.name === "AbortError";
}

export function apiUrl(path: string): string | null {
  if (!API_BASE_URL) return null;
  return `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export async function requestAt<T>(
  baseUrl: string | null,
  path: string,
  options: Options = {},
  disconnectedCode = "SERVICE_NOT_CONFIGURED",
): Promise<T> {
  const { method = "GET", body, signal, timeoutMs = DEFAULT_TIMEOUT_MS } = options;
  if (!baseUrl) {
    throw new ApiError(0, disconnectedCode, "The requested service is not configured.");
  }

  let serializedBody: string | undefined;
  if (body !== undefined) {
    try {
      serializedBody = JSON.stringify(body);
    } catch {
      throw new ApiError(0, "INVALID_REQUEST_BODY", "The request body could not be serialized.");
    }
    if (serializedBody === undefined) {
      throw new ApiError(0, "INVALID_REQUEST_BODY", "The request body could not be serialized.");
    }
  }

  const controller = new AbortController();
  let timedOut = false;
  const forwardAbort = () => controller.abort(signal?.reason);
  if (signal?.aborted) forwardAbort();
  else signal?.addEventListener("abort", forwardAbort, { once: true });
  const timeout = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    let res: Response;
    try {
      res = await fetch(`${baseUrl}${path.startsWith("/") ? path : `/${path}`}`, {
        method,
        cache: method === "GET" ? "no-store" : undefined,
        headers: serializedBody !== undefined ? { "Content-Type": "application/json" } : undefined,
        body: serializedBody,
        credentials: "include",
        signal: controller.signal,
      });
    } catch (error) {
      if (timedOut) throw new ApiError(0, "REQUEST_TIMEOUT", "The request timed out.");
      if (signal?.aborted || isAbortError(error)) throw error;
      throw new ApiError(0, "NETWORK_ERROR", "Network request failed");
    }

    if (res.status === 204) return undefined as T;

    let data: unknown = null;
    try {
      data = await res.json();
    } catch (error) {
      if (timedOut) throw new ApiError(0, "REQUEST_TIMEOUT", "The request timed out.");
      if (signal?.aborted || isAbortError(error)) throw error;
      if (res.ok) {
        throw new ApiError(res.status, "INVALID_RESPONSE", "The service returned an invalid response.");
      }
    }

    if (!res.ok) {
      const code =
        data && typeof data === "object" && "error" in data && typeof data.error === "string"
          ? data.error
          : "REQUEST_FAILED";
      if (res.status === 401 && code === "UNAUTHORIZED" && typeof window !== "undefined") {
        window.dispatchEvent(new Event("carbona:session-expired"));
      }
      throw new ApiError(res.status, code, code === "REQUEST_FAILED" ? undefined : code, data);
    }
    return data as T;
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener("abort", forwardAbort);
  }
}

export const request = <T>(path: string, options: Options = {}) =>
  requestAt<T>(API_BASE_URL, path, options, "BACKEND_NOT_CONFIGURED");

export const get = <T>(path: string, signal?: AbortSignal) => request<T>(path, { method: "GET", signal });
export const post = <T>(path: string, body?: unknown, signal?: AbortSignal, timeoutMs?: number) =>
  request<T>(path, { method: "POST", body, signal, timeoutMs });
export const patch = <T>(path: string, body?: unknown, signal?: AbortSignal, timeoutMs?: number) =>
  request<T>(path, { method: "PATCH", body, signal, timeoutMs });
export const del = <T>(path: string, signal?: AbortSignal) => request<T>(path, { method: "DELETE", signal });
