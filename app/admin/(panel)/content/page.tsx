import Link from "next/link";

import { adminFetch, qs } from "@/lib/admin/api";
import type { AdminComment, AdminPost, Page } from "@/lib/admin/types";
import { CommentTable, PostTable } from "@/components/admin/content-tables";
import { pageNum, sp } from "@/components/admin/format";
import { Pagination } from "@/components/admin/pagination";
import { FilterBar, PageHeader, Panel, SearchInput, Select } from "@/components/admin/ui";
import { cn } from "@/lib/utils";

export const metadata = { title: "Content" };

const PAGE_SIZE = 20;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function ContentPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const tab = sp(params.tab) === "comments" ? "comments" : "posts";
  const username = sp(params.username) ?? "";
  const page = pageNum(params.page);

  const tabs = (
    <div className="flex gap-1 border-b border-slate-200 px-4">
      {(["posts", "comments"] as const).map((t) => (
        <Link
          key={t}
          href={t === "posts" ? "/admin/content" : "/admin/content?tab=comments"}
          className={cn(
            "-mb-px border-b-2 px-3 py-3 text-sm font-medium capitalize",
            tab === t ? "border-blue-600 text-blue-700" : "border-transparent text-slate-500 hover:text-slate-900",
          )}
        >
          {t}
        </Link>
      ))}
    </div>
  );

  if (tab === "posts") {
    const includeDeleted = sp(params.include_deleted) ?? "";
    const data = await adminFetch<Page<AdminPost>>(
      `/posts${qs({ username, include_deleted: includeDeleted === "1", page, page_size: PAGE_SIZE })}`,
    );
    return (
      <>
        <PageHeader title="Content" description="Browse and moderate posts and comments." />
        <Panel>
          {tabs}
          <FilterBar>
            <SearchInput name="username" defaultValue={username} placeholder="Filter by @username" />
            <Select
              name="include_deleted"
              defaultValue={includeDeleted}
              options={[
                { value: "", label: "Live posts" },
                { value: "1", label: "Include removed" },
              ]}
            />
          </FilterBar>
          <PostTable posts={data.items} />
          <div className="px-4 pb-4">
            <Pagination
              basePath="/admin/content"
              params={{ username, include_deleted: includeDeleted }}
              page={page}
              pageSize={PAGE_SIZE}
              total={data.total}
            />
          </div>
        </Panel>
      </>
    );
  }

  const q = sp(params.q) ?? "";
  const postId = sp(params.post_id) ?? "";
  const data = await adminFetch<Page<AdminComment>>(
    `/comments${qs({ q, username, post_id: UUID_RE.test(postId) ? postId : "", page, page_size: PAGE_SIZE })}`,
  );
  return (
    <>
      <PageHeader title="Content" description="Browse and moderate posts and comments." />
      <Panel>
        {tabs}
        <FilterBar>
          <input type="hidden" name="tab" value="comments" />
          {postId && <input type="hidden" name="post_id" value={postId} />}
          <SearchInput name="q" defaultValue={q} placeholder="Search comment text…" />
          <SearchInput name="username" defaultValue={username} placeholder="Filter by @username" className="min-w-40 flex-none" />
        </FilterBar>
        {postId && (
          <p className="border-b border-slate-200 bg-blue-50 px-4 py-2 text-sm text-blue-800">
            Showing comments on post {postId.slice(0, 8)}…{" "}
            <Link href="/admin/content?tab=comments" className="font-medium underline">
              Clear
            </Link>
          </p>
        )}
        <CommentTable comments={data.items} />
        <div className="px-4 pb-4">
          <Pagination
            basePath="/admin/content"
            params={{ tab: "comments", q, username, post_id: postId }}
            page={page}
            pageSize={PAGE_SIZE}
            total={data.total}
          />
        </div>
      </Panel>
    </>
  );
}
