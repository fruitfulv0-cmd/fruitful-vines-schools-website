"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { portalHomeForRole } from "@/lib/auth/redirect";
import type { Role } from "@/lib/auth/rbac";

type SetupPayload = {
  otpAuthUrl: string;
  qrDataUrl: string;
  manualKey: string;
};

export default function TwoFactorGateClient(props: {
  role: Role;
  enrollmentRequired: boolean;
  pending: boolean;
}) {
  const router = useRouter();
  const portalHomeHref = portalHomeForRole(props.role);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [setup, setSetup] = useState<SetupPayload | null>(null);
  const [code, setCode] = useState("");
  const [backupCodes, setBackupCodes] = useState<string[] | null>(null);

  useEffect(() => {
    const handlePopState = () => {
      router.replace("/portal");
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [router]);

  async function parseResponsePayload(res: Response) {
    const payload = await res.json().catch(() => null);
    return payload && typeof payload === "object" ? payload : null;
  }

  async function goBackToPortalHome() {
    await signOut({ redirect: false });
    router.replace("/portal");
    router.refresh();
  }

  async function startSetup() {
    setError("");
    setMessage("");
    setLoading(true);
    try {
      const res = await fetch("/api/2fa/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rotate: true }),
      });
      const payload = await parseResponsePayload(res);
      if (!res.ok) {
        setError((payload as { error?: string } | null)?.error ?? "Could not initialize 2FA setup.");
        setLoading(false);
        return;
      }
      if (!payload) {
        setError("Unexpected response while preparing 2FA setup.");
        setLoading(false);
        return;
      }
      setSetup(payload as SetupPayload);
      setMessage("Scan the QR code with Google Authenticator and enter the current 6-digit code.");
    } catch {
      setError("Could not initialize 2FA setup.");
    } finally {
      setLoading(false);
    }
  }

  async function verifySetup(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const trimmed = code.trim();
    if (!/^\d{6}$/.test(trimmed)) {
      setError("Enter a valid 6-digit authenticator code.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/2fa/verify-setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: trimmed }),
      });
      const payload = await parseResponsePayload(res);
      if (!res.ok) {
        setError((payload as { error?: string } | null)?.error ?? "Invalid setup code.");
        setLoading(false);
        return;
      }
      setBackupCodes((payload as { backupCodes?: string[] } | null)?.backupCodes ?? []);
      setMessage("2FA activated. Save your backup codes now.");
      setCode("");
      router.refresh();
    } catch {
      setError("Could not verify setup code.");
    } finally {
      setLoading(false);
    }
  }

  async function verifyLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const trimmed = code.trim();
    if (!trimmed) {
      setError("Enter your authenticator or backup code.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/2fa/verify-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: trimmed }),
      });
      const payload = await parseResponsePayload(res);
      if (!res.ok) {
        setError((payload as { error?: string } | null)?.error ?? "Invalid code.");
        setLoading(false);
        return;
      }
      router.replace(portalHomeHref);
      router.refresh();
    } catch {
      setError("Could not verify code.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-6 shadow-xl dark:border-gray-700 dark:bg-surface-dark">
        <h1 className="font-display text-2xl font-bold text-navy dark:text-white">Two-Factor Authentication</h1>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
          {props.enrollmentRequired
            ? "Your role requires 2FA. Complete setup to continue."
            : "Enter your authenticator code to complete sign in."}
        </p>

        {error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-900/20 dark:text-red-300">
            {error}
          </div>
        )}
        {message && (
          <div className="mt-4 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-sm text-blue-700 dark:border-blue-900/40 dark:bg-blue-900/20 dark:text-blue-300">
            {message}
          </div>
        )}

        {props.enrollmentRequired && !setup && (
          <button onClick={startSetup} disabled={loading} className="brand-btn-primary mt-5 w-full">
            {loading ? "Preparing..." : "Set Up Google Authenticator"}
          </button>
        )}

        {setup && (
          <div className="mt-5 space-y-4">
            <div className="rounded-xl border border-gray-200 p-4 dark:border-white/15">
              <img src={setup.qrDataUrl} alt="2FA QR code" className="mx-auto h-56 w-56 rounded border border-gray-200 bg-white p-2" />
              <p className="mt-3 text-xs text-gray-500">Manual key</p>
              <p className="mt-1 break-all rounded bg-gray-100 px-2 py-1 font-mono text-xs text-gray-700 dark:bg-slate-800 dark:text-gray-200">
                {setup.manualKey}
              </p>
            </div>
            <form onSubmit={verifySetup} className="space-y-2">
              <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Enter 6-digit code"
              inputMode="numeric"
              autoComplete="one-time-code"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-zinc-800"
              required
            />
            <button type="submit" disabled={loading} className="brand-btn-primary w-full">
              {loading ? "Verifying..." : "Activate 2FA"}
              </button>
            </form>
          </div>
        )}

        {props.pending && !props.enrollmentRequired && (
          <form onSubmit={verifyLogin} className="mt-5 space-y-2">
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Authenticator or backup code"
              autoComplete="one-time-code"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-zinc-800"
              required
            />
            <button type="submit" disabled={loading} className="brand-btn-primary w-full">
              {loading ? "Verifying..." : "Verify and Continue"}
            </button>
          </form>
        )}

        {backupCodes && (
          <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-700/40 dark:bg-amber-950/20">
            <p className="text-sm font-semibold text-amber-900 dark:text-amber-300">
              Backup Codes (shown once)
            </p>
            <p className="mt-1 text-xs text-amber-800 dark:text-amber-200">
              Store these safely. Each code can be used only once.
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
              {backupCodes.map((item) => (
                <code key={item} className="rounded bg-white px-2 py-1 font-mono text-amber-900 dark:bg-slate-900 dark:text-amber-100">
                  {item}
                </code>
              ))}
            </div>
            <button
              className="mt-3 w-full rounded bg-amber-600 px-3 py-2 text-sm font-semibold text-white"
              onClick={() => {
                router.replace(portalHomeHref);
                router.refresh();
              }}
            >
              Continue to Portal
            </button>
          </div>
        )}
      </div>

      <p className="mt-4 text-center text-xs text-gray-500 dark:text-gray-400">
        <button
          type="button"
          onClick={goBackToPortalHome}
          className="font-medium text-gray-600 underline underline-offset-2 hover:text-primary dark:text-gray-300"
        >
          Go back to portal home
        </button>
      </p>
    </div>
  );
}
