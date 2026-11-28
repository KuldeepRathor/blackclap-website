"use server";

import { cookies } from "next/headers";
import { redirect, unstable_rethrow } from "next/navigation";
import { revalidatePath } from "next/cache";

import { ADMIN_COOKIE, AdminApiError, adminFetch, apiPublic } from "@/lib/admin/api";
import type { ActionResult, LoginResponse, ResolveAction } from "@/lib/admin/types";

// ── Auth ────────────────────────────────────────────────────────────────────

export type LoginState = { error: string | null };

export async function loginAction(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Email and password are required." };

  let res: LoginResponse;
  try {
    res = await apiPublic<LoginResponse>("/admin/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  } catch (e) {
    if (e instanceof AdminApiError) return { error: e.message };
    return { error: "Cannot reach the Blackclap API. Is the backend running?" };
  }

  (await cookies()).set(ADMIN_COOKIE, res.access_token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/admin",
    maxAge: res.expires_in,
  });
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  (await cookies()).delete({ name: ADMIN_COOKIE, path: "/admin" });
  redirect("/admin/login");
}

// ── Mutations ───────────────────────────────────────────────────────────────
// Server Actions are public endpoints; authorization comes from the backend
// checking the admin token in the httpOnly cookie on every call.

async function mutate(path: string, method: string, body?: unknown): Promise<ActionResult> {
  try {
    await adminFetch(path, { method, body });
  } catch (e) {
    unstable_rethrow(e); // let redirect() (expired session) through
    return { ok: false, error: e instanceof Error ? e.message : "Something went wrong" };
  }
  revalidatePath("/admin", "layout");
  return { ok: true };
}

function requireText(value: string, what: string): ActionResult | null {
  return value.trim() ? null : { ok: false, error: `${what} is required.` };
}

export async function banUser(userId: string, reason: string): Promise<ActionResult> {
  return (
    requireText(reason, "A reason") ??
    mutate(`/users/${userId}/ban`, "POST", { reason: reason.trim() })
  );
}

export async function unbanUser(userId: string): Promise<ActionResult> {
  return mutate(`/users/${userId}/unban`, "POST");
}

export async function deleteUser(userId: string): Promise<ActionResult> {
  return mutate(`/users/${userId}`, "DELETE");
}

export async function restoreUser(userId: string): Promise<ActionResult> {
  return mutate(`/users/${userId}/restore`, "POST");
}

export async function deletePost(postId: string): Promise<ActionResult> {
  return mutate(`/posts/${postId}`, "DELETE");
}

export async function restorePost(postId: string): Promise<ActionResult> {
  return mutate(`/posts/${postId}/restore`, "POST");
}

export async function deleteComment(commentId: string): Promise<ActionResult> {
  return mutate(`/comments/${commentId}`, "DELETE");
}

export async function resolveReport(
  reportId: string,
  action: ResolveAction,
  note: string,
): Promise<ActionResult> {
  return mutate(`/reports/${reportId}/resolve`, "POST", {
    action,
    note: note.trim() || null,
  });
}

export async function dismissReport(reportId: string, note: string): Promise<ActionResult> {
  return mutate(`/reports/${reportId}/dismiss`, "POST", { note: note.trim() || null });
}
