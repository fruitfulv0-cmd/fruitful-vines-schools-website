"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type StudentOption = {
  id: string;
  label: string;
};

type SessionOption = {
  id: string;
  name: string;
};

type TermOption = {
  id: string;
  name: string;
  sessionId: string;
};

export default function FeeEvidenceUploader(props: {
  students: StudentOption[];
  sessions: SessionOption[];
  terms: TermOption[];
  defaultStudentId?: string;
  defaultSessionId?: string;
  defaultTermId?: string;
}) {
  const router = useRouter();
  const [studentId, setStudentId] = useState(props.defaultStudentId ?? props.students[0]?.id ?? "");
  const [sessionId, setSessionId] = useState(props.defaultSessionId ?? props.sessions[0]?.id ?? "");
  const [termId, setTermId] = useState(props.defaultTermId ?? "");
  const [category, setCategory] = useState<"TUITION" | "PTA" | "EXAM" | "OTHER">("TUITION");
  const [paymentDate, setPaymentDate] = useState("");
  const [paymentChannel, setPaymentChannel] = useState("");
  const [comment, setComment] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [previewUrl, setPreviewUrl] = useState<string>("");

  const sessionTerms = useMemo(
    () => props.terms.filter((term) => term.sessionId === sessionId),
    [props.terms, sessionId]
  );

  useEffect(() => {
    if (!file || !file.type.startsWith("image/")) {
      setPreviewUrl("");
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");

    if (!studentId || !sessionId || !termId || !file) {
      setError("Select student, session, term, and file.");
      return;
    }

    const allowed = ["application/pdf", "image/jpeg", "image/png"];
    if (!allowed.includes(file.type)) {
      setError("Allowed file types are PDF, JPG, and PNG.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("File exceeds 5MB size limit.");
      return;
    }

    setSubmitting(true);
    try {
      const signRes = await fetch("/api/uploads/r2", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: file.name,
          contentType: file.type,
          entityType: "fee_evidence",
          entityId: studentId,
        }),
      });
      if (!signRes.ok) throw new Error("Failed to prepare upload.");
      const signData = (await signRes.json()) as { key: string; signedUrl: string };

      const uploadRes = await fetch(signData.signedUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });
      if (!uploadRes.ok) throw new Error("File upload failed.");

      const evidenceRes = await fetch("/api/fees/evidence", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentProfileId: studentId,
          termId,
          sessionId,
          category,
          r2Key: signData.key,
          fileName: file.name,
          mimeType: file.type,
          sizeBytes: file.size,
          paymentDate: paymentDate || undefined,
          paymentChannel: paymentChannel || undefined,
          comment: comment || undefined,
        }),
      });
      const payload = await evidenceRes.json();
      if (!evidenceRes.ok) {
        throw new Error(payload?.error || "Failed to submit evidence.");
      }

      setMessage(`Evidence submitted. Reference: ${payload.reference}`);
      setFile(null);
      setComment("");
      setPaymentChannel("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-xl border border-gray-200 p-4 dark:border-white/15">
      <h2 className="font-semibold text-navy dark:text-white">Upload Fee Evidence</h2>
      <p className="mt-1 text-xs text-muted-light dark:text-gray-300">Accepted: PDF, JPG, PNG (max 5MB)</p>

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <select
          value={studentId}
          onChange={(event) => setStudentId(event.target.value)}
          className="rounded border border-gray-300 px-3 py-2 text-sm"
          required
        >
          {props.students.map((student) => (
            <option key={student.id} value={student.id}>
              {student.label}
            </option>
          ))}
        </select>

        <select
          value={sessionId}
          onChange={(event) => {
            const nextSessionId = event.target.value;
            setSessionId(nextSessionId);
            const firstTerm = props.terms.find((term) => term.sessionId === nextSessionId);
            setTermId(firstTerm?.id ?? "");
          }}
          className="rounded border border-gray-300 px-3 py-2 text-sm"
          required
        >
          <option value="">Select session</option>
          {props.sessions.map((session) => (
            <option key={session.id} value={session.id}>
              {session.name}
            </option>
          ))}
        </select>

        <select
          value={termId}
          onChange={(event) => setTermId(event.target.value)}
          className="rounded border border-gray-300 px-3 py-2 text-sm"
          required
        >
          <option value="">Select term</option>
          {sessionTerms.map((term) => (
            <option key={term.id} value={term.id}>
              {term.name}
            </option>
          ))}
        </select>

        <select
          value={category}
          onChange={(event) => setCategory(event.target.value as "TUITION" | "PTA" | "EXAM" | "OTHER")}
          className="rounded border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="TUITION">Tuition</option>
          <option value="PTA">PTA</option>
          <option value="EXAM">Exam</option>
          <option value="OTHER">Other</option>
        </select>

        <input
          type="date"
          value={paymentDate}
          onChange={(event) => setPaymentDate(event.target.value)}
          className="rounded border border-gray-300 px-3 py-2 text-sm"
        />
        <input
          value={paymentChannel}
          onChange={(event) => setPaymentChannel(event.target.value)}
          placeholder="Bank/Channel (optional)"
          className="rounded border border-gray-300 px-3 py-2 text-sm"
        />
      </div>

      <textarea
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        placeholder="Comment (optional)"
        className="mt-2 w-full rounded border border-gray-300 px-3 py-2 text-sm"
        rows={3}
      />

      <input
        type="file"
        accept=".pdf,image/png,image/jpeg"
        className="mt-2 block w-full rounded border border-gray-300 px-3 py-2 text-sm"
        onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        required
      />
      {file && (
        <div className="mt-2 rounded border border-gray-200 p-2 text-xs dark:border-white/10">
          <p className="font-semibold text-navy dark:text-white">{file.name}</p>
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Fee evidence preview"
              className="mt-2 max-h-40 rounded border border-gray-200 object-contain dark:border-white/10"
            />
          ) : (
            <p className="mt-1 text-muted-light dark:text-gray-300">Preview not available for this file type.</p>
          )}
        </div>
      )}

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

      <button
        type="submit"
        className="brand-btn-primary mt-3 disabled:cursor-not-allowed disabled:opacity-60"
        disabled={submitting}
      >
        {submitting ? "Uploading..." : "Submit Evidence"}
      </button>
    </form>
  );
}
