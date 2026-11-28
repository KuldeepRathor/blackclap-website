const dateFmt = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
});
const dateTimeFmt = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export const formatDate = (iso: string | null) => (iso ? dateFmt.format(new Date(iso)) : "—");
export const formatDateTime = (iso: string | null) =>
  iso ? dateTimeFmt.format(new Date(iso)) : "—";
export const formatNumber = (n: number) => new Intl.NumberFormat("en-IN").format(n);

export function humanize(value: string) {
  return value.replace(/[_.]/g, " ").replace(/^\w/, (c) => c.toUpperCase());
}

/** First value of a searchParams entry. */
export function sp(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v;
}

export function pageNum(v: string | string[] | undefined): number {
  const n = Number(sp(v));
  return Number.isInteger(n) && n > 0 ? n : 1;
}
