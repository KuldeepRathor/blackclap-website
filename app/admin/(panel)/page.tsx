import Link from "next/link";
import { Ban, Flag, FileImage, MessageCircle, MessagesSquare, UserCheck, Users, UserX } from "lucide-react";

import { adminFetch } from "@/lib/admin/api";
import type { Stats } from "@/lib/admin/types";
import { BarChart } from "@/components/admin/bar-chart";
import { formatNumber } from "@/components/admin/format";
import { PageHeader } from "@/components/admin/ui";

export const metadata = { title: "Dashboard" };

function StatCard({
  label,
  value,
  icon: Icon,
  href,
  accent,
}: {
  label: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
  href?: string;
  accent: string;
}) {
  const body = (
    <div className="flex h-full items-start justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-shadow hover:shadow-md">
      <div>
        <p className="text-sm text-slate-500">{label}</p>
        <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
          {formatNumber(value)}
        </p>
      </div>
      <span className={`rounded-xl p-2.5 ${accent}`}>
        <Icon className="size-5" />
      </span>
    </div>
  );
  return href ? <Link href={href}>{body}</Link> : body;
}

export default async function DashboardPage() {
  const s = await adminFetch<Stats>("/stats");

  return (
    <>
      <PageHeader title="Dashboard" description="Platform overview for the last 30 days." />

      {s.reports_pending > 0 && (
        <Link
          href="/admin/reports"
          className="mb-6 flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900 hover:bg-amber-100"
        >
          <Flag className="size-5 shrink-0" />
          <span>
            <strong>{formatNumber(s.reports_pending)}</strong> report
            {s.reports_pending === 1 ? " is" : "s are"} waiting for review →
          </span>
        </Link>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total users" value={s.users_total} icon={Users} href="/admin/users" accent="bg-blue-50 text-blue-600" />
        <StatCard label="Active users" value={s.users_active} icon={UserCheck} href="/admin/users?status=active" accent="bg-emerald-50 text-emerald-600" />
        <StatCard label="Banned" value={s.users_banned} icon={Ban} href="/admin/users?status=banned" accent="bg-red-50 text-red-600" />
        <StatCard label="Deleted (pending purge)" value={s.users_deleted} icon={UserX} href="/admin/users?status=deleted" accent="bg-amber-50 text-amber-600" />
        <StatCard label="Posts" value={s.posts_total} icon={FileImage} href="/admin/content" accent="bg-violet-50 text-violet-600" />
        <StatCard label="Comments" value={s.comments_total} icon={MessageCircle} href="/admin/content?tab=comments" accent="bg-pink-50 text-pink-600" />
        <StatCard label="Chat messages" value={s.messages_total} icon={MessagesSquare} accent="bg-sky-50 text-sky-600" />
        <StatCard label="Pending reports" value={s.reports_pending} icon={Flag} href="/admin/reports" accent="bg-orange-50 text-orange-600" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <BarChart title="New signups" data={s.signups_daily} color="#3b82f6" />
        <BarChart title="New posts" data={s.posts_daily} color="#8b5cf6" />
      </div>
    </>
  );
}
