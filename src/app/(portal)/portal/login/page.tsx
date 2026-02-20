"use client";

import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Mail, Lock, LogIn } from "lucide-react";
import { portalHomeForRole } from "@/lib/auth/redirect";
import type { Role } from "@/lib/auth/rbac";

export default function PortalLoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const precheckRes = await fetch("/api/auth/precheck", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email, password: form.password }),
      });
      const precheck = (await precheckRes.json()) as {
        error?: string;
      };

      if (!precheckRes.ok) {
        setError(precheck.error || "Invalid credentials. Please try again.");
        setLoading(false);
        return;
      }

      const res = await signIn("credentials", {
        email: form.email,
        password: form.password,
        redirect: false,
      });

      if (!res?.ok) {
        setError("Sign in failed. Please check your credentials.");
        setLoading(false);
        return;
      }

      const sessionRes = await fetch("/api/auth/session");
      const session = await sessionRes.json();
      const role = session?.user?.role as Role | undefined;
      const pending = Boolean(session?.user?.twoFactorPending);
      const enrollmentRequired = Boolean(session?.user?.twoFactorEnrollmentRequired);

      if (pending || enrollmentRequired) {
        router.push("/portal/2fa");
      } else if (role) {
        router.push(portalHomeForRole(role));
      } else {
        router.push("/portal");
      }
      router.refresh();
    } catch {
      setError("An error occurred. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white dark:bg-surface-dark rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="bg-primary pt-10 pb-8 px-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white/20 text-white mb-4">
            <span className="font-display font-bold text-3xl">F</span>
          </div>
          <h2 className="text-2xl font-display font-bold text-white">School Portal</h2>
          <p className="mt-2 text-sm text-white/70">Enter email and password to continue</p>
        </div>

        <div className="p-8">
          {error && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/40 dark:bg-red-900/20 dark:text-red-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-3.5 text-gray-400" />
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 bg-gray-50 py-3 pl-9 pr-3 text-sm text-gray-900 focus:border-primary focus:ring-primary dark:border-gray-600 dark:bg-zinc-800 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-3.5 text-gray-400" />
                <input
                  type="password"
                  required
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 bg-gray-50 py-3 pl-9 pr-3 text-sm text-gray-900 focus:border-primary focus:ring-primary dark:border-gray-600 dark:bg-zinc-800 dark:text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-primary py-3 font-medium text-white transition-all hover:bg-primary-light disabled:opacity-60"
            >
              <span className="inline-flex items-center gap-2">
                <LogIn size={16} />
                {loading ? "Signing in..." : "Sign In"}
              </span>
            </button>
          </form>
        </div>
      </div>

      <p className="mt-4 text-center text-sm text-gray-500 dark:text-gray-400">
        Want the main website instead?{" "}
        <Link href="/" className="font-medium text-gray-600 underline underline-offset-2 hover:text-primary dark:text-gray-300">
          Go back to website
        </Link>
      </p>
    </div>
  );
}
