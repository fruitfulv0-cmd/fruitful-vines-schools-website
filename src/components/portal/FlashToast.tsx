"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";

export default function FlashToast() {
  const searchParams = useSearchParams();
  const [visible, setVisible] = useState(true);

  const payload = useMemo(() => {
    const ok = searchParams.get("ok");
    const error = searchParams.get("error");
    if (error) return { tone: "error" as const, text: error };
    if (ok) return { tone: "ok" as const, text: ok };
    return null;
  }, [searchParams]);

  useEffect(() => {
    setVisible(true);
    if (!payload) return;
    const timer = setTimeout(() => setVisible(false), 5000);
    return () => clearTimeout(timer);
  }, [payload]);

  if (!payload || !visible) return null;

  const style =
    payload.tone === "error"
      ? "border-red-200 bg-red-50 text-red-700 dark:border-red-900/60 dark:bg-red-900/30 dark:text-red-200"
      : "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-900/30 dark:text-emerald-200";

  return (
    <div
      className={`fixed bottom-4 right-4 z-50 max-w-md rounded-lg border px-4 py-3 text-sm shadow-xl ${style}`}
      role="status"
      aria-live="polite"
    >
      <div className="flex items-start justify-between gap-3">
        <p>{payload.text}</p>
        <button
          type="button"
          onClick={() => setVisible(false)}
          className="rounded px-1 py-0.5 text-xs opacity-75 hover:opacity-100"
          aria-label="Dismiss message"
        >
          Close
        </button>
      </div>
    </div>
  );
}
