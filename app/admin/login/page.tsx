import type { Metadata } from "next";
import Image from "next/image";
import { ShieldCheck } from "lucide-react";

import { LoginForm } from "@/components/admin/login-form";

export const metadata: Metadata = { title: "Sign in" };

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { expired } = await searchParams;
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4">
      <div className="pointer-events-none absolute -top-32 -left-32 size-96 rounded-full bg-blue-400/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 size-96 rounded-full bg-violet-400/20 blur-3xl" />

      <div className="relative w-full max-w-sm overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="h-1 bg-gradient-to-r from-blue-500 via-violet-500 to-pink-500" />
        <div className="p-8">
          <div className="mb-6 flex items-center gap-3">
            <Image src="/images/blackclap_logo.png" alt="Blackclap" width={40} height={40} className="rounded-xl" />
            <div>
              <h1 className="text-lg font-bold text-slate-900">Blackclap Admin</h1>
              <p className="flex items-center gap-1 text-xs text-slate-500">
                <ShieldCheck className="size-3.5" /> Authorized staff only
              </p>
            </div>
          </div>
          <LoginForm expired={expired === "1"} />
        </div>
      </div>
    </div>
  );
}
