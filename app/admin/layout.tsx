import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Admin — Blackclap", template: "%s — Blackclap Admin" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-slate-50">{children}</div>;
}
