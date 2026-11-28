"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Flag, LayoutDashboard, ScrollText, Images, Users } from "lucide-react";

import { cn } from "@/lib/utils";

const items = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/reports", label: "Reports", icon: Flag, badgeKey: "reports" as const },
  { href: "/admin/content", label: "Content", icon: Images },
  { href: "/admin/audit", label: "Audit log", icon: ScrollText },
];

export function SidebarNav({ pendingReports }: { pendingReports: number }) {
  const pathname = usePathname();
  return (
    <nav className="flex gap-1 overflow-x-auto md:flex-col md:overflow-visible">
      {items.map(({ href, label, icon: Icon, badgeKey }) => {
        const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex shrink-0 items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-gradient-to-r from-blue-500/10 to-violet-500/10 text-blue-700"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
            )}
          >
            <Icon className="size-4" />
            <span>{label}</span>
            {badgeKey === "reports" && pendingReports > 0 && (
              <span className="ml-auto rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] font-bold leading-none text-white tabular-nums">
                {pendingReports > 99 ? "99+" : pendingReports}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
