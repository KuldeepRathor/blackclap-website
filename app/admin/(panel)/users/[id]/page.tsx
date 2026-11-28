import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Ban, RotateCcw, ShieldCheck, Trash2 } from "lucide-react";

import { AdminApiError, adminFetch } from "@/lib/admin/api";
import { banUser, deleteUser, restoreUser, unbanUser } from "@/lib/admin/actions";
import type { AdminPost, AdminUserDetail, AuditLog, Page } from "@/lib/admin/types";
import { ActionButton } from "@/components/admin/action-button";
import { UserStatusBadge } from "@/components/admin/badge";
import { PostTable } from "@/components/admin/content-tables";
import { formatDate, formatDateTime, formatNumber, humanize } from "@/components/admin/format";
import { Avatar, Panel } from "@/components/admin/ui";

export const metadata = { title: "User" };

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function UserDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID_RE.test(id)) notFound();

  let user: AdminUserDetail;
  try {
    user = await adminFetch<AdminUserDetail>(`/users/${id}`);
  } catch (e) {
    if (e instanceof AdminApiError && e.status === 404) notFound();
    throw e;
  }
  const [posts, history] = await Promise.all([
    adminFetch<Page<AdminPost>>(`/posts?user_id=${id}&include_deleted=true&page_size=10`),
    adminFetch<Page<AuditLog>>(`/audit-logs?target_id=${id}&page_size=10`),
  ]);

  const stats = [
    ["Posts", user.post_count],
    ["Followers", user.follower_count],
    ["Following", user.following_count],
    ["Reports against", user.reports_against],
    ["Reports filed", user.reports_filed],
  ] as const;

  return (
    <>
      <Link href="/admin/users" className="mb-4 inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900">
        <ArrowLeft className="size-4" /> All users
      </Link>

      <Panel className="p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4">
            <Avatar src={user.avatar_url} name={user.username} size={64} />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate text-xl font-bold text-slate-900">
                  {user.display_name || user.username}
                </h1>
                <UserStatusBadge isActive={user.is_active} isBanned={user.is_banned} />
              </div>
              <p className="text-sm text-slate-500">
                @{user.username} · {user.email}
              </p>
              <p className="mt-0.5 text-xs text-slate-400">Joined {formatDate(user.created_at)}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {user.is_banned ? (
              <ActionButton
                label={<><ShieldCheck className="size-4" /> Unban</>}
                title={`Unban @${user.username}?`}
                description="They will be able to sign in and use the app again."
                confirmLabel="Unban"
                variant="primary"
                action={unbanUser.bind(null, user.id)}
              />
            ) : (
              <ActionButton
                variant="danger"
                label={<><Ban className="size-4" /> Ban</>}
                title={`Ban @${user.username}?`}
                description="Signs them out on every device, blocks login, hides their profile from search, and stops push notifications."
                confirmLabel="Ban user"
                input={{ label: "Reason", required: true, placeholder: "e.g. Repeated harassment reports" }}
                action={banUser.bind(null, user.id)}
              />
            )}
            {user.is_active ? (
              <ActionButton
                variant="danger"
                label={<><Trash2 className="size-4" /> Delete</>}
                title={`Delete @${user.username}'s account?`}
                description="Same as the user deleting their own account: it is deactivated now and permanently purged after the 30-day grace period. You can restore it until then."
                confirmLabel="Delete account"
                action={deleteUser.bind(null, user.id)}
              />
            ) : (
              <ActionButton
                label={<><RotateCcw className="size-4" /> Restore</>}
                title={`Restore @${user.username}'s account?`}
                description="Cancels the pending deletion."
                confirmLabel="Restore"
                action={restoreUser.bind(null, user.id)}
              />
            )}
          </div>
        </div>

        {user.is_banned && (
          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            <strong>Banned {formatDateTime(user.banned_at)}</strong>
            {user.ban_reason && <> — {user.ban_reason}</>}
          </div>
        )}
        {!user.is_active && user.deleted_at && (
          <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            Account deleted {formatDateTime(user.deleted_at)}; it will be purged 30 days after that.
          </div>
        )}
        {user.bio && <p className="mt-5 text-sm whitespace-pre-line text-slate-700">{user.bio}</p>}

        <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {stats.map(([label, value]) => (
            <div key={label} className="rounded-xl bg-slate-50 px-4 py-3">
              <dt className="text-xs text-slate-500">{label}</dt>
              <dd className="text-lg font-semibold text-slate-900 tabular-nums">{formatNumber(value)}</dd>
            </div>
          ))}
        </dl>
      </Panel>

      <Panel className="mt-6">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <h2 className="font-semibold text-slate-900">Recent posts</h2>
          {posts.total > posts.items.length && (
            <Link href={`/admin/content?username=${user.username}&include_deleted=1`} className="text-sm text-blue-600 hover:underline">
              View all {formatNumber(posts.total)} →
            </Link>
          )}
        </div>
        <PostTable posts={posts.items} showAuthor={false} />
      </Panel>

      <Panel className="mt-6">
        <h2 className="border-b border-slate-200 px-4 py-3 font-semibold text-slate-900">Admin history</h2>
        {history.items.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-slate-400">No admin actions on this account.</p>
        ) : (
          <ul className="divide-y divide-slate-100 text-sm">
            {history.items.map((log) => (
              <li key={log.id} className="flex flex-wrap items-baseline justify-between gap-2 px-4 py-3">
                <span>
                  <span className="font-medium text-slate-900">{humanize(log.action)}</span>
                  <span className="text-slate-500"> by {log.admin_name}</span>
                  {typeof log.details?.reason === "string" && (
                    <span className="text-slate-500"> — {log.details.reason}</span>
                  )}
                </span>
                <span className="text-xs text-slate-400">{formatDateTime(log.created_at)}</span>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}
