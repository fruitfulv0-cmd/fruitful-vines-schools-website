"use client";

import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Mail, Lock, LogIn } from "lucide-react";

export default function PortalLoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "", twoFactorCode: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await signIn("credentials", {
        email: form.email,
        password: form.password,
        twoFactorCode: form.twoFactorCode,
        redirect: false,
      });

      if (res?.ok) {
        // Fetch session to determine role for smart redirect
        const sessionRes = await fetch("/api/auth/session");
        const session = await sessionRes.json();
        const role = session?.user?.role;

        if (role === "super_admin") {
          router.push("/portal/superadmin");
        } else if (role === "admin") {
          router.push("/portal/admin");
        } else if (role === "hod") {
          router.push("/portal/hod");
        } else if (role === "teacher") {
          router.push("/portal/teacher");
        } else if (role === "student") {
          router.push("/portal/student");
        } else {
          router.push("/portal");
        }
        router.refresh();
      } else {
        setError("Invalid credentials. Please try again.");
        setLoading(false);
      }
    } catch (err) {
      setError("An error occurred. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white dark:bg-surface-dark rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="bg-primary pt-10 pb-8 px-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white/20 text-white mb-4">
            <span className="font-display font-bold text-3xl">F</span>
          </div>
          <h2 className="text-2xl font-display font-bold text-white">School Portal</h2>
          <p className="mt-2 text-sm text-white/70">Students · Parents · Teachers</p>
        </div>

        <div className="p-8">
          {error && (
            <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 rounded-lg text-red-700 dark:text-red-300 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Email
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-3.5 text-gray-400" />
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full pl-9 pr-3 py-3 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-gray-50 dark:bg-zinc-800 text-gray-900 dark:text-white focus:border-primary focus:ring-primary"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Password
              </label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-3.5 text-gray-400" />
                <input
                  type="password"
                  required
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full pl-9 pr-3 py-3 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-gray-50 dark:bg-zinc-800 text-gray-900 dark:text-white focus:border-primary focus:ring-primary"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                2FA Code (if enabled)
              </label>
              <input
                inputMode="numeric"
                pattern="[0-9]*"
                value={form.twoFactorCode}
                onChange={(e) => setForm({ ...form, twoFactorCode: e.target.value })}
                className="w-full px-3 py-3 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-gray-50 dark:bg-zinc-800 text-gray-900 dark:text-white focus:border-primary focus:ring-primary"
                placeholder="123456"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 bg-primary hover:bg-primary-light disabled:opacity-60 text-white rounded-lg font-medium transition-all"
            >
              <LogIn size={16} />
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

        </div>
      </div>
    </div>
  );
}
