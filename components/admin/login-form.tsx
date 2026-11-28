"use client";

import { useActionState } from "react";
import { Loader2, Lock, Mail } from "lucide-react";

import { loginAction, type LoginState } from "@/lib/admin/actions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initial: LoginState = { error: null };

export function LoginForm({ expired }: { expired: boolean }) {
  const [state, formAction, pending] = useActionState(loginAction, initial);
  const error = state.error ?? (expired ? "Your session expired. Please sign in again." : null);

  return (
    <form action={formAction} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="admin-email">Email</Label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <Input
            id="admin-email"
            name="email"
            type="email"
            autoComplete="username"
            required
            placeholder="admin@blackclap.com"
            className="h-11 pl-10"
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="admin-password">Password</Label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <Input
            id="admin-password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="h-11 pl-10"
          />
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <button
        id="admin-login-submit-btn"
        type="submit"
        disabled={pending}
        className="btn-primary flex h-11 w-full items-center justify-center gap-2 rounded-lg text-sm font-semibold text-white disabled:opacity-60"
      >
        {pending && <Loader2 className="size-4 animate-spin" />}
        Sign in
      </button>
    </form>
  );
}
