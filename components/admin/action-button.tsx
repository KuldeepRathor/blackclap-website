"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";
import type { ActionResult } from "@/lib/admin/types";

type Variant = "danger" | "neutral" | "primary";

const triggerStyles: Record<Variant, string> = {
  danger: "border-red-200 bg-white text-red-600 hover:bg-red-50",
  neutral: "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
  primary: "border-transparent btn-primary text-white",
};

/**
 * A button that opens a confirmation dialog and then runs a bound Server
 * Action. Optionally collects a text input (ban reason, moderator note).
 */
export function ActionButton({
  label,
  title,
  description,
  confirmLabel,
  variant = "neutral",
  size = "sm",
  input,
  action,
}: {
  label: React.ReactNode;
  title: string;
  description?: string;
  confirmLabel?: string;
  variant?: Variant;
  size?: "sm" | "xs";
  input?: { label: string; placeholder?: string; required?: boolean; maxLength?: number };
  action: (text: string) => Promise<ActionResult>;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const close = () => {
    if (pending) return;
    setOpen(false);
    setText("");
    setError(null);
  };

  const confirm = () => {
    if (input?.required && !text.trim()) {
      setError(`${input.label} is required.`);
      return;
    }
    setError(null);
    startTransition(async () => {
      const res = await action(text);
      if (res.ok) {
        setOpen(false);
        setText("");
      } else {
        setError(res.error);
      }
    });
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-lg border font-medium transition-colors whitespace-nowrap",
          size === "sm" ? "px-3 py-1.5 text-sm" : "px-2 py-1 text-xs",
          triggerStyles[variant],
        )}
      >
        {label}
      </button>

      <dialog
        ref={dialogRef}
        onClose={close}
        onCancel={(e) => {
          if (pending) e.preventDefault();
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-slate-200 bg-white p-0 shadow-2xl backdrop:bg-slate-900/40 backdrop:backdrop-blur-sm"
      >
        <div className="p-6">
          <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
          {description && <p className="mt-1.5 text-sm text-slate-500">{description}</p>}

          {input && (
            <label className="mt-4 block">
              <span className="text-sm font-medium text-slate-700">
                {input.label}
                {!input.required && <span className="font-normal text-slate-400"> (optional)</span>}
              </span>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={input.placeholder}
                maxLength={input.maxLength ?? 500}
                rows={3}
                className="mt-1.5 w-full resize-none rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-400 focus:ring-3 focus:ring-blue-100"
              />
            </label>
          )}

          {error && (
            <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="mt-6 flex justify-end gap-2">
            <button
              type="button"
              onClick={close}
              disabled={pending}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={confirm}
              disabled={pending}
              className={cn(
                "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:opacity-60",
                variant === "danger" ? "bg-red-600 hover:bg-red-700" : "btn-primary",
              )}
            >
              {pending && <Loader2 className="size-4 animate-spin" />}
              {confirmLabel ?? "Confirm"}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
