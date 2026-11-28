import Link from "next/link";

import { adminFetch, qs } from "@/lib/admin/api";
import type { AuditLog, Page } from "@/lib/admin/types";
import { Badge, type Tone } from "@/components/admin/badge";
import { formatDateTime, humanize, pageNum } from "@/components/admin/format";
import { Pagination } from "@/components/admin/pagination";
import { EmptyRow, PageHeader, Panel, Table } from "@/components/admin/ui";

export const metadata = { title: "Audit log" };

const PAGE_SIZE = 50;

function actionTone(action: string): Tone {
  if (/ban$|delete|remove/.test(action)) return "red";
  if (/unban|restore/.test(action)) return "green";
  if (action.startsWith("report.")) return "amber";
  return "neutral";
}

function targetLink(log: AuditLog): string | null {
  if (log.target_type === "user") return `/admin/users/${log.target_id}`;
  if (log.target_type === "post" && typeof log.details?.user_id === "string")
    return `/admin/users/${log.details.user_id}`;
  return null;
}

function summary(log: AuditLog): string {
  const d = log.details ?? {};
  const parts: string[] = [];
  if (typeof d.username === "string") parts.push(`@${d.username}`);
  if (typeof d.reason === "string") parts.push(d.reason);
  if (typeof d.action === "string") parts.push(`action: ${humanize(d.action)}`);
  if (typeof d.reports_closed === "number") parts.push(`${d.reports_closed} report(s) closed`);
  if (typeof d.content === "string") parts.push(`“${d.content.slice(0, 80)}”`);
  if (typeof d.note === "string" && d.note) parts.push(`note: ${d.note}`);
  return parts.join(" · ");
}

export default async function AuditPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const page = pageNum((await searchParams).page);
  const data = await adminFetch<Page<AuditLog>>(`/audit-logs${qs({ page, page_size: PAGE_SIZE })}`);

  return (
    <>
      <PageHeader title="Audit log" description="Every moderation action taken in this panel." />
      <Panel>
        <Table head={["When", "Admin", "Action", "Target", "Details"]}>
          {data.items.length === 0 && <EmptyRow cols={5}>No admin actions yet.</EmptyRow>}
          {data.items.map((log) => {
            const href = targetLink(log);
            return (
              <tr key={log.id}>
                <td className="whitespace-nowrap text-slate-500">{formatDateTime(log.created_at)}</td>
                <td className="whitespace-nowrap font-medium text-slate-800">{log.admin_name}</td>
                <td>
                  <Badge tone={actionTone(log.action)}>{humanize(log.action)}</Badge>
                </td>
                <td className="whitespace-nowrap">
                  {href ? (
                    <Link href={href} className="text-blue-600 hover:underline">
                      {log.target_type} {log.target_id.slice(0, 8)}
                    </Link>
                  ) : (
                    <span className="text-slate-500">
                      {log.target_type} {log.target_id.slice(0, 8)}
                    </span>
                  )}
                </td>
                <td className="max-w-md text-slate-600">{summary(log)}</td>
              </tr>
            );
          })}
        </Table>
        <div className="px-4 pb-4">
          <Pagination basePath="/admin/audit" params={{}} page={page} pageSize={PAGE_SIZE} total={data.total} />
        </div>
      </Panel>
    </>
  );
}
