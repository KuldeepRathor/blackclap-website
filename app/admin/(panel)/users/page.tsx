import Link from "next/link";

import { adminFetch, qs } from "@/lib/admin/api";
import type { AdminUserItem, Page } from "@/lib/admin/types";
import { UserStatusBadge } from "@/components/admin/badge";
import { formatDate, pageNum, sp } from "@/components/admin/format";
import { Pagination } from "@/components/admin/pagination";
import { Avatar, EmptyRow, FilterBar, PageHeader, Panel, SearchInput, Select, Table } from "@/components/admin/ui";

export const metadata = { title: "Users" };

const PAGE_SIZE = 20;

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const q = sp(params.q) ?? "";
  const status = sp(params.status) ?? "";
  const page = pageNum(params.page);

  const data = await adminFetch<Page<AdminUserItem>>(
    `/users${qs({ q, status, page, page_size: PAGE_SIZE })}`,
  );

  return (
    <>
      <PageHeader title="Users" description="Search, inspect, and moderate app accounts." />
      <Panel>
        <FilterBar>
          <SearchInput name="q" defaultValue={q} placeholder="Search username, email, or name…" />
          <Select
            name="status"
            defaultValue={status}
            options={[
              { value: "", label: "All statuses" },
              { value: "active", label: "Active" },
              { value: "banned", label: "Banned" },
              { value: "deleted", label: "Deleted" },
            ]}
          />
        </FilterBar>

        <Table head={["User", "Email", "Status", "Joined"]}>
          {data.items.length === 0 && <EmptyRow cols={4}>No users match these filters.</EmptyRow>}
          {data.items.map((u) => (
            <tr key={u.id} className="hover:bg-slate-50">
              <td>
                <Link href={`/admin/users/${u.id}`} className="flex items-center gap-3">
                  <Avatar src={u.avatar_url} name={u.username} />
                  <span className="min-w-0">
                    <span className="block truncate font-medium text-slate-900 hover:underline">
                      {u.display_name || u.username}
                    </span>
                    <span className="block truncate text-xs text-slate-500">@{u.username}</span>
                  </span>
                </Link>
              </td>
              <td className="text-slate-600">{u.email}</td>
              <td>
                <UserStatusBadge isActive={u.is_active} isBanned={u.is_banned} />
              </td>
              <td className="whitespace-nowrap text-slate-500">{formatDate(u.created_at)}</td>
            </tr>
          ))}
        </Table>
        <div className="px-4 pb-4">
          <Pagination basePath="/admin/users" params={{ q, status }} page={page} pageSize={PAGE_SIZE} total={data.total} />
        </div>
      </Panel>
    </>
  );
}
