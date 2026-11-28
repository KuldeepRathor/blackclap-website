import Link from "next/link";
import { Ban, Check, EyeOff, X } from "lucide-react";

import { adminFetch, qs } from "@/lib/admin/api";
import { dismissReport, resolveReport } from "@/lib/admin/actions";
import type { AdminReport, Page } from "@/lib/admin/types";
import { ActionButton } from "@/components/admin/action-button";
import { Badge, ReportStatusBadge } from "@/components/admin/badge";
import { formatDateTime, humanize, pageNum, sp } from "@/components/admin/format";
import { Pagination } from "@/components/admin/pagination";
import { FilterBar, PageHeader, Panel, Select, Thumb } from "@/components/admin/ui";

export const metadata = { title: "Reports" };

const PAGE_SIZE = 15;

function ReportActions({ r }: { r: AdminReport }) {
  const owner = r.target_owner_username ? `@${r.target_owner_username}` : "the owner";
  const noteInput = { label: "Moderator note", placeholder: "Visible to other admins only", maxLength: 1000 };
  const canRemove = r.target_type !== "user" && !r.target_removed;
  return (
    <div className="flex flex-wrap gap-2">
      {canRemove && (
        <ActionButton
          variant="danger"
          label={<><EyeOff className="size-4" /> Remove {r.target_type}</>}
          title={`Remove this ${r.target_type}?`}
          description={`Removes the reported ${r.target_type} and resolves every pending report on it.`}
          confirmLabel="Remove & resolve"
          input={noteInput}
          action={resolveReport.bind(null, r.id, "remove_content")}
        />
      )}
      {r.target_owner_id && (
        <ActionButton
          variant="danger"
          label={<><Ban className="size-4" /> Ban {owner}</>}
          title={`Ban ${owner}?`}
          description={
            r.target_type === "user"
              ? "Bans the account and resolves every pending report on it."
              : `Bans ${owner}, removes the reported ${r.target_type}, and resolves every pending report on it.`
          }
          confirmLabel="Ban & resolve"
          input={noteInput}
          action={resolveReport.bind(null, r.id, "ban_user")}
        />
      )}
      <ActionButton
        label={<><Check className="size-4" /> Resolve, no action</>}
        title="Resolve without action?"
        description="Marks the report as handled without changing the content or the account (e.g. already dealt with)."
        confirmLabel="Resolve"
        input={noteInput}
        action={resolveReport.bind(null, r.id, "none")}
      />
      <ActionButton
        label={<><X className="size-4" /> Dismiss</>}
        title="Dismiss this report?"
        description="Use when the report isn't a violation. Every pending report on the same target is dismissed too."
        confirmLabel="Dismiss"
        input={noteInput}
        action={dismissReport.bind(null, r.id)}
      />
    </div>
  );
}

function targetHref(r: AdminReport): string | null {
  if (r.target_type === "user") return `/admin/users/${r.target_id}`;
  if (r.target_owner_id) return `/admin/users/${r.target_owner_id}`;
  return null;
}

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const status = sp(params.status) ?? "pending";
  const targetType = sp(params.target_type) ?? "";
  const page = pageNum(params.page);

  const data = await adminFetch<Page<AdminReport>>(
    `/reports${qs({ status: status === "all" ? "" : status, target_type: targetType, page, page_size: PAGE_SIZE })}`,
  );

  return (
    <>
      <PageHeader
        title="Reports"
        description={
          status === "pending"
            ? "Oldest first. One decision closes every pending report on the same target."
            : "User reports from the app."
        }
      />
      <Panel>
        <FilterBar>
          <Select
            name="status"
            defaultValue={status}
            options={[
              { value: "pending", label: "Pending" },
              { value: "resolved", label: "Resolved" },
              { value: "dismissed", label: "Dismissed" },
              { value: "all", label: "All" },
            ]}
          />
          <Select
            name="target_type"
            defaultValue={targetType}
            options={[
              { value: "", label: "All types" },
              { value: "post", label: "Posts" },
              { value: "comment", label: "Comments" },
              { value: "user", label: "Users" },
            ]}
          />
        </FilterBar>

        {data.items.length === 0 ? (
          <p className="px-4 py-16 text-center text-sm text-slate-400">
            {status === "pending" ? "🎉 The queue is empty." : "No reports match these filters."}
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {data.items.map((r) => {
              const href = targetHref(r);
              return (
                <li key={r.id} className="p-4 md:p-5">
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <Badge tone="red">{humanize(r.reason)}</Badge>
                    <Badge tone="blue">{r.target_type}</Badge>
                    <ReportStatusBadge status={r.status} />
                    <span className="text-slate-500">
                      reported by{" "}
                      <Link href={`/admin/users/${r.reporter_id}`} className="font-medium text-slate-700 hover:underline">
                        @{r.reporter_username ?? "unknown"}
                      </Link>{" "}
                      · {formatDateTime(r.created_at)}
                    </span>
                  </div>

                  <div className="mt-3 flex gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                    {r.target_type === "post" && <Thumb src={r.target_thumbnail} />}
                    <div className="min-w-0 flex-1 text-sm">
                      {r.target_preview ? (
                        <p className="line-clamp-3 whitespace-pre-line text-slate-800">{r.target_preview}</p>
                      ) : (
                        <p className="italic text-slate-400">This {r.target_type} no longer exists.</p>
                      )}
                      <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        {r.target_owner_username && r.target_type !== "user" && <span>by @{r.target_owner_username}</span>}
                        {r.target_removed && r.target_preview && <Badge tone="red">Removed</Badge>}
                        {href && (
                          <Link href={href} className="text-blue-600 hover:underline">
                            View account →
                          </Link>
                        )}
                      </p>
                    </div>
                  </div>

                  {r.details && (
                    <p className="mt-3 text-sm text-slate-600">
                      <span className="font-medium text-slate-700">Reporter&apos;s note:</span> {r.details}
                    </p>
                  )}

                  {r.status === "pending" ? (
                    <div className="mt-4">
                      <ReportActions r={r} />
                    </div>
                  ) : (
                    <p className="mt-3 text-sm text-slate-500">
                      {r.status === "dismissed" ? "Dismissed" : `Resolved (${humanize(r.resolution_action ?? "none")})`}
                      {r.resolved_by_name && <> by {r.resolved_by_name}</>} · {formatDateTime(r.resolved_at)}
                      {r.admin_note && <span className="block text-slate-600">“{r.admin_note}”</span>}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        <div className="px-4 pb-4">
          <Pagination
            basePath="/admin/reports"
            params={{ status: status === "pending" ? undefined : status, target_type: targetType }}
            page={page}
            pageSize={PAGE_SIZE}
            total={data.total}
          />
        </div>
      </Panel>
    </>
  );
}
