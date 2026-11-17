/**
 * Centralized API client — every UI component talks to the backend ONLY
 * through these modules. The base URL comes from the environment
 * (NEXT_PUBLIC_API_BASE_URL) so the same layer points at a remote backend
 * without touching UI code. When unset, requests go to the app's own /api.
 */

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") || "/api";

export class ApiError extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string, message?: string) {
    super(message || code);
    this.status = status;
    this.code = code;
  }
}

type Options = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  signal?: AbortSignal;
};

export async function request<T>(path: string, options: Options = {}): Promise<T> {
  const { method = "GET", body, signal } = options;
  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      credentials: "include",
      signal,
    });
  } catch {
    throw new ApiError(0, "NETWORK_ERROR", "Network request failed");
  }

  if (res.status === 204) return undefined as T;

  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    const err = data as { error?: string } | null;
    throw new ApiError(res.status, err?.error || "REQUEST_FAILED", err?.error);
  }
  return data as T;
}

export const get = <T>(path: string, signal?: AbortSignal) => request<T>(path, { method: "GET", signal });
export const post = <T>(path: string, body?: unknown, signal?: AbortSignal) =>
  request<T>(path, { method: "POST", body, signal });
export const patch = <T>(path: string, body?: unknown, signal?: AbortSignal) =>
  request<T>(path, { method: "PATCH", body, signal });
export const del = <T>(path: string, signal?: AbortSignal) => request<T>(path, { method: "DELETE", signal });
