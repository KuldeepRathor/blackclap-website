"use client";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
      <p className="font-semibold">Something went wrong</p>
      <p className="mt-1">
        {process.env.NODE_ENV === "development"
          ? error.message
          : "The admin API returned an error. Check that the backend is running."}
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-4 rounded-lg border border-red-200 bg-white px-3 py-1.5 font-medium hover:bg-red-100"
      >
        Try again
      </button>
    </div>
  );
}
