import Image from "next/image";
import Link from "next/link";
import { LogOut } from "lucide-react";

import { adminFetch } from "@/lib/admin/api";
import { logoutAction } from "@/lib/admin/actions";
import type { Admin, AdminReport, Page } from "@/lib/admin/types";
import { SidebarNav } from "@/components/admin/sidebar-nav";
import { Avatar } from "@/components/admin/ui";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  // Validates the session on every navigation; a 401 redirects to login.
  const [admin, pending] = await Promise.all([
    adminFetch<Admin>("/auth/me"),
    adminFetch<Page<AdminReport>>("/reports?status=pending&page_size=1").catch(() => null),
  ]);

  return (
    <div className="md:flex">
      <aside className="border-b border-slate-200 bg-white md:sticky md:top-0 md:flex md:h-screen md:w-60 md:shrink-0 md:flex-col md:border-r md:border-b-0">
        <div className="flex items-center justify-between gap-3 px-4 py-4 md:px-5 md:py-6">
          <Link href="/admin" className="flex items-center gap-2.5">
            <Image src="/images/blackclap_logo.png" alt="" width={32} height={32} className="rounded-lg" />
            <span className="font-bold text-slate-900">
              Blackclap <span className="gradient-text">Admin</span>
            </span>
          </Link>
        </div>
        <div className="px-3 pb-3 md:flex-1">
          <SidebarNav pendingReports={pending?.total ?? 0} />
        </div>
        <div className="hidden border-t border-slate-200 p-4 md:block">
          <div className="flex items-center gap-3">
            <Avatar src={null} name={admin.name} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-900">{admin.name}</p>
              <p className="truncate text-xs text-slate-500">{admin.email}</p>
            </div>
            <form action={logoutAction}>
              <button
                type="submit"
                title="Sign out"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <LogOut className="size-4" />
                <span className="sr-only">Sign out</span>
              </button>
            </form>
          </div>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-end border-b border-slate-200 bg-white px-4 py-2 md:hidden">
          <form action={logoutAction}>
            <button type="submit" className="flex items-center gap-1.5 text-sm text-slate-600">
              <LogOut className="size-4" /> Sign out
            </button>
          </form>
        </div>
        <div className="mx-auto max-w-6xl px-4 py-6 md:px-8 md:py-8">{children}</div>
      </div>
    </div>
  );
}
