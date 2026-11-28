import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const ADMIN_COOKIE = "admin_token";

const API_URL = process.env.BLACKCLAP_API_URL ?? "http://localhost:8000/api/v1";

export class AdminApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

function errorMessage(body: unknown, status: number): string {
  if (body && typeof body === "object" && "detail" in body) {
    const detail = (body as { detail: unknown }).detail;
    if (typeof detail === "string") return detail;
    // FastAPI validation errors: [{ msg, loc, ... }]
    if (Array.isArray(detail) && detail[0]?.msg) return String(detail[0].msg);
  }
  return `Request failed (${status})`;
}

/** Unauthenticated call — only used for login. */
export async function apiPublic<T>(path: string, init: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...init.headers },
    cache: "no-store",
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new AdminApiError(res.status, errorMessage(body, res.status));
  return body as T;
}

/**
 * Authenticated call to /api/v1/admin/*. Reads the httpOnly admin cookie on
 * the server. On 401 (expired/invalid token) it redirects to the login page —
 * the backend is the real authority on the session, not the cookie's presence.
 */
export async function adminFetch<T>(
  path: string,
  init: { method?: string; body?: unknown } = {},
): Promise<T> {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!token) redirect("/admin/login");

  let res: Response;
  try {
    res = await fetch(`${API_URL}/admin${path}`, {
      method: init.method ?? "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        ...(init.body !== undefined && { "Content-Type": "application/json" }),
      },
      body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
      cache: "no-store",
    });
  } catch {
    throw new AdminApiError(503, "Cannot reach the Blackclap API. Is the backend running?");
  }

  if (res.status === 401) redirect("/admin/login?expired=1");
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new AdminApiError(res.status, errorMessage(body, res.status));
  return body as T;
}

/** Build a query string, dropping empty values. */
export function qs(params: Record<string, string | number | boolean | undefined | null>) {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== "") sp.set(k, String(v));
  }
  const s = sp.toString();
  return s ? `?${s}` : "";
}
