"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function DocumentUploader(props: {
  entityType: string;
  entityId: string;
  title: string;
  description?: string;
  accept?: string;
  maxBytes?: number;
}) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!file) {
      setError("Choose a file.");
      return;
    }

    const maxBytes = props.maxBytes ?? 5 * 1024 * 1024;
    if (file.size > maxBytes) {
      setError(`File size must be <= ${Math.round(maxBytes / 1024 / 1024)}MB.`);
      return;
    }

    setUploading(true);
    try {
      const signRes = await fetch("/api/uploads/r2", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: file.name,
          contentType: file.type || "application/octet-stream",
          entityType: props.entityType,
          entityId: props.entityId,
        }),
      });
      const signPayload = (await signRes.json()) as { key?: string; signedUrl?: string; error?: string };
      if (!signRes.ok || !signPayload.signedUrl) {
        throw new Error(signPayload.error || "Failed to sign upload.");
      }

      const uploadRes = await fetch(signPayload.signedUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type || "application/octet-stream" },
        body: file,
      });
      if (!uploadRes.ok) throw new Error("Upload failed.");

      setMessage("Document uploaded successfully.");
      setFile(null);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-xl border border-gray-200 p-4 dark:border-white/15">
      <h2 className="font-semibold text-navy dark:text-white">{props.title}</h2>
      {props.description && <p className="mt-1 text-sm text-muted-light dark:text-gray-300">{props.description}</p>}

      <input
        type="file"
        accept={props.accept}
        className="mt-3 block w-full rounded border border-gray-300 px-3 py-2 text-sm"
        onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        required
      />

      {message && (
        <p className="mt-2 rounded border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          {message}
        </p>
      )}
      {error && (
        <p className="mt-2 rounded border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}
        </p>
      )}

      <button type="submit" className="brand-btn-primary mt-3" disabled={uploading}>
        {uploading ? "Uploading..." : "Upload Document"}
      </button>
    </form>
  );
}
