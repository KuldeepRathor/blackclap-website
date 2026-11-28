import Link from "next/link";
import { RotateCcw, Trash2 } from "lucide-react";

import { deleteComment, deletePost, restorePost } from "@/lib/admin/actions";
import type { AdminComment, AdminPost } from "@/lib/admin/types";
import { ActionButton } from "@/components/admin/action-button";
import { Badge } from "@/components/admin/badge";
import { formatDateTime } from "@/components/admin/format";
import { EmptyRow, Table, Thumb } from "@/components/admin/ui";

export function PostTable({ posts, showAuthor = true }: { posts: AdminPost[]; showAuthor?: boolean }) {
  const head = ["Post", ...(showAuthor ? ["Author"] : []), "Type", "Posted", ""];
  return (
    <Table head={head}>
      {posts.length === 0 && <EmptyRow cols={head.length}>No posts.</EmptyRow>}
      {posts.map((p) => (
        <tr key={p.id} className={p.deleted_at ? "bg-slate-50/60" : "hover:bg-slate-50"}>
          <td>
            <div className="flex max-w-md items-center gap-3">
              <Thumb src={p.thumbnail_url} />
              <div className="min-w-0">
                <p className={`line-clamp-2 ${p.caption ? "text-slate-800" : "italic text-slate-400"}`}>
                  {p.caption || "No caption"}
                </p>
                {p.deleted_at && (
                  <Badge tone="red" className="mt-1">
                    Removed
                  </Badge>
                )}
              </div>
            </div>
          </td>
          {showAuthor && (
            <td>
              <Link href={`/admin/users/${p.user_id}`} className="text-slate-700 hover:underline">
                @{p.username}
              </Link>
            </td>
          )}
          <td>
            <Badge tone="violet">
              {p.media_type}
              {p.media_count > 1 && ` ×${p.media_count}`}
            </Badge>
          </td>
          <td className="whitespace-nowrap text-slate-500">{formatDateTime(p.created_at)}</td>
          <td className="text-right">
            {p.deleted_at ? (
              <ActionButton
                size="xs"
                label={<><RotateCcw className="size-3.5" /> Restore</>}
                title="Restore this post?"
                description="It will be visible in feeds and on the author's profile again."
                confirmLabel="Restore"
                action={restorePost.bind(null, p.id)}
              />
            ) : (
              <ActionButton
                size="xs"
                variant="danger"
                label={<><Trash2 className="size-3.5" /> Remove</>}
                title="Remove this post?"
                description="The post is hidden from all users. You can restore it later."
                confirmLabel="Remove post"
                action={deletePost.bind(null, p.id)}
              />
            )}
          </td>
        </tr>
      ))}
    </Table>
  );
}

export function CommentTable({ comments }: { comments: AdminComment[] }) {
  return (
    <Table head={["Comment", "Author", "Posted", ""]}>
      {comments.length === 0 && <EmptyRow cols={4}>No comments.</EmptyRow>}
      {comments.map((c) => (
        <tr key={c.id} className="hover:bg-slate-50">
          <td>
            <p className="line-clamp-3 max-w-lg text-slate-800">{c.content}</p>
            <Link
              href={`/admin/content?tab=comments&post_id=${c.post_id}`}
              className="mt-0.5 block text-xs text-slate-400 hover:underline"
            >
              {c.parent_id ? "Reply" : "Comment"} on post {c.post_id.slice(0, 8)}…
            </Link>
          </td>
          <td>
            <Link href={`/admin/users/${c.user_id}`} className="text-slate-700 hover:underline">
              @{c.username}
            </Link>
          </td>
          <td className="whitespace-nowrap text-slate-500">{formatDateTime(c.created_at)}</td>
          <td className="text-right">
            <ActionButton
              size="xs"
              variant="danger"
              label={<><Trash2 className="size-3.5" /> Delete</>}
              title="Delete this comment?"
              description="Comments are permanently deleted. The text is kept in the audit log."
              confirmLabel="Delete comment"
              action={deleteComment.bind(null, c.id)}
            />
          </td>
        </tr>
      ))}
    </Table>
  );
}
