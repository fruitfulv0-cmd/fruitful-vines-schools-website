"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2,
  Download,
  Loader2,
  Mail,
  MessageCircle,
  RefreshCw,
  XCircle,
} from "lucide-react";

const WHATSAPP_NUMBER = "2347060449278";
const EMAIL_PRIMARY = "fvcollege@gmail.com";

type VerifyState =
  | { kind: "loading" }
  | {
      kind: "success";
      reference: string;
      productType: string;
      productLabel: string;
      amountNaira: number;
      downloadUrl: string;
    }
  | { kind: "pending"; reference: string; message: string }
  | { kind: "failed"; reference: string; message: string }
  | { kind: "suspicious"; reference: string; message: string }
  | { kind: "error"; message: string };

export default function PaymentCallback() {
  const params = useSearchParams();
  const reference =
    params.get("reference") || params.get("trxref") || "";
  const [state, setState] = useState<VerifyState>({ kind: "loading" });
  const lastDownloadedUrl = useRef<string | null>(null);

  // Auto-trigger download once when payment is first confirmed.
  useEffect(() => {
    if (state.kind !== "success") return;
    if (lastDownloadedUrl.current === state.downloadUrl) return;

    lastDownloadedUrl.current = state.downloadUrl;
    const a = document.createElement("a");
    a.href = state.downloadUrl;
    a.download = "";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }, [state]);

  const verify = useCallback(async () => {
    if (!reference) {
      setState({ kind: "error", message: "Missing payment reference." });
      return;
    }
    setState({ kind: "loading" });
    try {
      const res = await fetch(
        `/api/paystack/verify?reference=${encodeURIComponent(reference)}`,
      );
      const data = await res.json();
      if (data.status === "success") {
        setState({
          kind: "success",
          reference: data.reference,
          productType: data.productType,
          productLabel: data.productLabel,
          amountNaira: data.amountNaira,
          downloadUrl: data.downloadUrl,
        });
      } else if (data.status === "abandoned" || data.status === "pending") {
        setState({
          kind: "pending",
          reference,
          message: data.message || "Payment not confirmed yet.",
        });
      } else if (data.status === "suspicious") {
        setState({
          kind: "suspicious",
          reference,
          message: data.message || "Payment could not be verified.",
        });
      } else {
        setState({
          kind: "failed",
          reference,
          message: data.message || "Payment was not successful.",
        });
      }
    } catch {
      setState({
        kind: "error",
        message: "Could not reach the verification service. Try again.",
      });
    }
  }, [reference]);

  useEffect(() => {
    verify();
  }, [verify]);

  const supportLinks = (
    <div className="mt-6 flex flex-wrap gap-3">
      <a
        href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
          `Hello, I need help with my application form payment. Reference: ${reference}`,
        )}`}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-600"
      >
        <MessageCircle size={16} /> Contact on WhatsApp
      </a>
      <a
        href={`mailto:${EMAIL_PRIMARY}?subject=${encodeURIComponent(
          `Application form payment help (ref ${reference})`,
        )}`}
        className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-bold text-navy ring-1 ring-gray-200 hover:bg-gray-50 dark:bg-slate-800 dark:text-white dark:ring-gray-700"
      >
        <Mail size={16} /> Email the School
      </a>
    </div>
  );

  return (
    <div className="mx-auto max-w-2xl rounded-2xl bg-white p-8 shadow-lg dark:bg-slate-900">
      {state.kind === "loading" && (
        <div className="flex flex-col items-center gap-3 text-center">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <h2 className="font-display text-2xl font-bold text-navy dark:text-white">
            Verifying payment…
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-300">
            Please wait while we confirm your payment with Paystack.
          </p>
        </div>
      )}

      {state.kind === "success" && (
        <div>
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-10 w-10 text-emerald-500" />
            <h2 className="font-display text-2xl font-bold text-navy dark:text-white">
              Payment Successful
            </h2>
          </div>
          <dl className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">Form</dt>
              <dd className="text-sm font-semibold text-navy dark:text-white">{state.productLabel}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">Amount paid</dt>
              <dd className="text-sm font-semibold text-navy dark:text-white">
                ₦{state.amountNaira.toLocaleString("en-NG")}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">Reference</dt>
              <dd className="font-mono text-sm text-navy dark:text-white">{state.reference}</dd>
            </div>
          </dl>

          <a
            href={state.downloadUrl}
            className="mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-primary-light"
          >
            <Download size={16} /> Download {state.productLabel}
          </a>

          <p className="mt-6 text-sm text-gray-600 dark:text-gray-300">
            After completing the form, submit it to the school by email or WhatsApp.
          </p>
          {supportLinks}
        </div>
      )}

      {state.kind === "pending" && (
        <div>
          <div className="flex items-center gap-3">
            <Loader2 className="h-10 w-10 text-amber-500" />
            <h2 className="font-display text-2xl font-bold text-navy dark:text-white">
              Payment Not Confirmed Yet
            </h2>
          </div>
          <p className="mt-4 text-sm text-gray-600 dark:text-gray-300">
            {state.message} If you just completed payment, please wait a moment
            and click Verify Again. If you were debited but still cannot
            download your form, contact the school with your payment reference{" "}
            <span className="font-mono">{state.reference}</span>.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              onClick={verify}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-bold text-white hover:bg-primary-light"
            >
              <RefreshCw size={16} /> Verify Again
            </button>
            <Link
              href="/admissions"
              className="inline-flex items-center gap-2 rounded-xl bg-secondary px-4 py-2 text-sm font-bold text-navy hover:bg-secondary/90"
            >
              Try Payment Again
            </Link>
          </div>
          {supportLinks}
        </div>
      )}

      {state.kind === "failed" && (
        <div>
          <div className="flex items-center gap-3">
            <XCircle className="h-10 w-10 text-red-500" />
            <h2 className="font-display text-2xl font-bold text-navy dark:text-white">
              Payment Was Not Successful
            </h2>
          </div>
          <p className="mt-4 text-sm text-gray-600 dark:text-gray-300">
            Your application form has not been unlocked. You can try again, or
            contact the school if you believe you were debited. Reference:{" "}
            <span className="font-mono">{state.reference}</span>.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/admissions"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-bold text-white hover:bg-primary-light"
            >
              Try Again
            </Link>
            <button
              onClick={verify}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-bold text-navy ring-1 ring-gray-200 hover:bg-gray-50 dark:bg-slate-800 dark:text-white dark:ring-gray-700"
            >
              <RefreshCw size={16} /> Verify Again
            </button>
          </div>
          {supportLinks}
        </div>
      )}

      {state.kind === "suspicious" && (
        <div>
          <div className="flex items-center gap-3">
            <XCircle className="h-10 w-10 text-amber-500" />
            <h2 className="font-display text-2xl font-bold text-navy dark:text-white">
              Payment Could Not Be Verified
            </h2>
          </div>
          <p className="mt-4 text-sm text-gray-600 dark:text-gray-300">
            {state.message} Please contact the school with your payment
            reference <span className="font-mono">{state.reference}</span> so it can
            be checked.
          </p>
          {supportLinks}
        </div>
      )}

      {state.kind === "error" && (
        <div>
          <h2 className="font-display text-2xl font-bold text-navy dark:text-white">
            Something Went Wrong
          </h2>
          <p className="mt-4 text-sm text-gray-600 dark:text-gray-300">{state.message}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              onClick={verify}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-bold text-white hover:bg-primary-light"
            >
              <RefreshCw size={16} /> Try Again
            </button>
            <Link
              href="/admissions"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-bold text-navy ring-1 ring-gray-200 hover:bg-gray-50 dark:bg-slate-800 dark:text-white dark:ring-gray-700"
            >
              Back to Admissions
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
