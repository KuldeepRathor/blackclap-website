import type { DailyCount } from "@/lib/admin/types";
import { formatDate, formatNumber } from "@/components/admin/format";

/** Dependency-free daily bar chart (CSS bars, native tooltips). */
export function BarChart({
  title,
  data,
  color,
}: {
  title: string;
  data: DailyCount[];
  color: string;
}) {
  const max = Math.max(1, ...data.map((d) => d.count));
  const total = data.reduce((s, d) => s + d.count, 0);
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-baseline justify-between">
        <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
        <span className="text-sm text-slate-500">
          <span className="font-semibold text-slate-900 tabular-nums">{formatNumber(total)}</span>{" "}
          in {data.length} days
        </span>
      </div>
      <div className="mt-4 flex h-36 items-end gap-[3px]" role="img" aria-label={`${title} bar chart`}>
        {data.map((d) => (
          <div
            key={d.date}
            title={`${formatDate(d.date)}: ${d.count}`}
            className="group relative flex-1 rounded-t-[3px] transition-opacity hover:opacity-80"
            style={{
              height: `${Math.max((d.count / max) * 100, d.count ? 4 : 1.5)}%`,
              background: d.count ? color : "rgb(226 232 240)",
            }}
          />
        ))}
      </div>
      <div className="mt-2 flex justify-between text-xs text-slate-400">
        <span>{data[0] && formatDate(data[0].date)}</span>
        <span>{data.at(-1) && formatDate(data.at(-1)!.date)}</span>
      </div>
    </div>
  );
}
