import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { formatNumber } from "@/components/admin/format";

/** Server-rendered pager: keeps the current filters, swaps only `page`. */
export function Pagination({
  basePath,
  params,
  page,
  pageSize,
  total,
}: {
  basePath: string;
  params: Record<string, string | undefined>;
  page: number;
  pageSize: number;
  total: number;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const href = (p: number) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v) sp.set(k, v);
    if (p > 1) sp.set("page", String(p));
    const s = sp.toString();
    return s ? `${basePath}?${s}` : basePath;
  };
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  const btn =
    "inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50";
  const disabled = "pointer-events-none opacity-40";

  return (
    <div className="flex items-center justify-between gap-4 pt-4 text-sm text-slate-500">
      <span>
        {formatNumber(from)}–{formatNumber(to)} of {formatNumber(total)}
      </span>
      <div className="flex items-center gap-2">
        <Link
          href={href(page - 1)}
          className={`${btn} ${page <= 1 ? disabled : ""}`}
          aria-disabled={page <= 1}
        >
          <ChevronLeft className="size-4" /> Prev
        </Link>
        <span className="tabular-nums">
          {page} / {pages}
        </span>
        <Link
          href={href(page + 1)}
          className={`${btn} ${page >= pages ? disabled : ""}`}
          aria-disabled={page >= pages}
        >
          Next <ChevronRight className="size-4" />
        </Link>
      </div>
    </div>
  );
}
