"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function PortalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[portal:error]", error);
  }, [error]);

  const isSchemaError =
    /does not exist|relation|table|P2021|P2022|The table/i.test(error.message ?? "");

  return (
    <div className="portal-bg min-h-screen">
      <div className="section-shell py-16">
        <div className="mx-auto max-w-2xl rounded-2xl border border-red-200 bg-white p-8 shadow-sm dark:border-red-900/60 dark:bg-slate-950">
          <h1 className="font-display text-2xl font-bold text-navy dark:text-white">
            Portal request failed
          </h1>
          <p className="mt-3 text-sm text-muted-light dark:text-gray-300">
            {isSchemaError
              ? "Database tables are missing or outdated. Run migrations and seed before using the portal."
              : "Something unexpected happened while loading this page. Please try again."}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={reset}
              className="rounded bg-navy px-4 py-2 text-sm font-semibold text-white"
            >
              Retry
            </button>
            <Link
              href="/portal"
              className="rounded border border-gray-300 px-4 py-2 text-sm font-semibold text-navy dark:text-white"
            >
              Go to Portal Home
            </Link>
            <Link
              href="/portal/login"
              className="rounded border border-gray-300 px-4 py-2 text-sm font-semibold text-navy dark:text-white"
            >
              Back to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
