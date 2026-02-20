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
  const mode: "setup" | "verify" = props.enrollmentRequired ? "setup" : "verify";

  const [loading, setLoading] = useState(false);
  const [setupRequested, setSetupRequested] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [setup, setSetup] = useState<SetupPayload | null>(null);
  const [code, setCode] = useState("");
  const [backupCodes, setBackupCodes] = useState<string[] | null>(null);
  const [continueReady, setContinueReady] = useState(false);

  useEffect(() => {
    if (backupCodes) {
      const t = setTimeout(() => setContinueReady(true), 3000);
      return () => clearTimeout(t);
    }
  }, [backupCodes]);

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

  async function forceToLogin() {
    await signOut({ redirect: false });
    router.replace("/portal/login");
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

      if (res.status === 401 || res.status === 403) {
        await forceToLogin();
        return;
      }

      if (!res.ok) {
        setError((payload as { error?: string } | null)?.error ?? "Could not initialize 2FA setup.");
        return;
      }

      if (!payload) {
        setError("Unexpected response while preparing 2FA setup.");
        return;
      }

      setSetup(payload as SetupPayload);
      setMessage("Scan the QR code in Google Authenticator, then enter the 6-digit code below.");
    } catch {
      setError("Could not initialize 2FA setup.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (mode !== "setup" || setup || loading || setupRequested) return;
    setSetupRequested(true);
    void startSetup();
    // startSetup intentionally excluded to avoid repeated setup calls.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, setup, loading, setupRequested]);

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

      if (res.status === 401 || res.status === 403) {
        await forceToLogin();
        return;
      }

      if (!res.ok) {
        setError((payload as { error?: string } | null)?.error ?? "Invalid setup code.");
        return;
      }

      setBackupCodes((payload as { backupCodes?: string[] } | null)?.backupCodes ?? []);
      setMessage("2FA activated. Save your backup codes now.");
      setCode("");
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

      if (res.status === 401 || res.status === 403) {
        await forceToLogin();
        return;
      }

      if (!res.ok) {
        if (res.status === 400 && (payload as { error?: string } | null)?.error?.includes("not pending")) {
          router.replace(portalHomeHref);
          router.refresh();
          return;
        }

        setError((payload as { error?: string } | null)?.error ?? "Invalid code.");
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
    <div className="flex flex-col items-center justify-center py-6 md:py-12">
      <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-xl dark:border-gray-700 dark:bg-surface-dark">
        <h1 className="font-display text-center text-xl font-bold text-navy dark:text-white md:text-2xl">
          {mode === "setup" ? "Set Up Authenticator" : "Enter Authenticator Code"}
        </h1>
        <p className="mt-2 text-center text-sm text-gray-600 dark:text-gray-300">
          {mode === "setup"
            ? "Your role requires 2FA. Complete setup to continue."
            : "Enter your authenticator or backup code to continue."}
        </p>

        {error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-900/20 dark:text-red-300">
            {error}
          </div>
        )}

        {message && <p className="mt-2 text-center text-xs text-blue-700 dark:text-blue-300">{message}</p>}

        {mode === "setup" && !backupCodes && (
          <div className="mt-2.5 space-y-2">
            {!setup && loading && (
              <p className="text-center text-sm text-gray-500 dark:text-gray-300">Preparing authenticator setup...</p>
            )}

            {!setup && !loading && (
              <div className="mx-auto w-full max-w-sm">
                <button onClick={startSetup} className="brand-btn-primary w-full">
                  Retry setup
                </button>
              </div>
            )}

            {setup && (
              <div className="flex flex-col items-center gap-6 mt-4">
                <div className="w-full rounded-xl border border-gray-200 p-4 dark:border-white/15 flex flex-col items-center">
                  <img
                    src={setup.qrDataUrl}
                    alt="2FA QR code"
                    className="h-48 w-48 rounded-lg border border-gray-200 bg-white p-2"
                  />
                  <p className="mt-4 text-xs text-gray-500 font-medium">Manual key:</p>
                  <p className="mt-1 break-all rounded bg-gray-100 px-3 py-1.5 font-mono text-xs text-center text-gray-700 dark:bg-slate-800 dark:text-gray-200">
                    {setup.manualKey}
                  </p>
                </div>

                <form onSubmit={verifySetup} className="w-full space-y-3 mt-2">
                  <label className="block text-center text-sm font-semibold text-gray-700 dark:text-gray-200">
                    Enter your 6-digit code
                  </label>
                  <input
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="123456"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-center text-lg tracking-widest font-mono dark:border-gray-600 dark:bg-zinc-800"
                    required
                  />
                  <button type="submit" disabled={loading} className="brand-btn-primary w-full py-2.5 text-base">
                    {loading ? "Verifying..." : "Activate 2FA"}
                  </button>
                </form>
              </div>
            )}
          </div>
        )}

        {mode === "verify" && (
          <form onSubmit={verifyLogin} className="mx-auto mt-6 w-full space-y-3">
            <label className="block text-center text-sm font-semibold text-gray-700 dark:text-gray-200">
              Enter authenticator or backup code
            </label>
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="e.g. 123456"
              autoComplete="one-time-code"
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-center text-lg font-mono dark:border-gray-600 dark:bg-zinc-800"
              required
            />
            <button type="submit" disabled={loading} className="brand-btn-primary w-full py-2.5 text-base">
              {loading ? "Verifying..." : "Verify and Continue"}
            </button>
          </form>
        )}

        {backupCodes && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 dark:border-amber-700/40 dark:bg-amber-950/20">
            <p className="text-sm font-semibold text-amber-900 dark:text-amber-300">Backup Codes (shown once)</p>
            <p className="mt-1 text-xs text-amber-800 dark:text-amber-200">
              Store these safely. Each code can be used only once.
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
              {backupCodes.map((item) => (
                <code
                  key={item}
                  className="rounded bg-white px-2 py-1 font-mono text-amber-900 dark:bg-slate-900 dark:text-amber-100"
                >
                  {item}
                </code>
              ))}
            </div>
            <button
              className={`mt-4 w-full rounded px-4 py-2.5 text-sm font-semibold text-white transition-colors ${continueReady ? "bg-amber-600 hover:bg-amber-700" : "bg-amber-400/50 cursor-not-allowed"
                }`}
              disabled={!continueReady}
              onClick={() => {
                router.replace(portalHomeHref);
                router.refresh();
              }}
            >
              {continueReady ? "Continue to Portal" : "Please save your codes first..."}
            </button>
          </div>
        )}
      </div>
      <p className="mt-4 text-center text-sm text-gray-500 dark:text-gray-400">
        <button
          type="button"
          onClick={goBackToPortalHome}
          className="font-medium text-gray-600 underline underline-offset-2 hover:text-navy dark:text-gray-300 dark:hover:text-white"
        >
          Go back to portal home
        </button>
      </p>
    </div>
  );
}
