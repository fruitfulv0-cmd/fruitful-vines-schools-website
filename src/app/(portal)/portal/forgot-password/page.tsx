import crypto from "crypto";
import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/portal/messaging";

function buildRedirect(params: { ok?: string; error?: string }) {
  const query = new URLSearchParams();
  if (params.ok) query.set("ok", params.ok);
  if (params.error) query.set("error", params.error);
  return `/portal/forgot-password${query.toString() ? `?${query.toString()}` : ""}`;
}

async function requestResetAction(formData: FormData) {
  "use server";
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!email) {
    redirect(buildRedirect({ error: "Email is required." }));
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (user) {
    const token = crypto.randomUUID();
    const expires = new Date(Date.now() + 60 * 60 * 1000);
    await prisma.verificationToken.create({
      data: {
        identifier: email,
        token,
        expires,
      },
    });

    const base = process.env.NEXTAUTH_URL ?? process.env.APP_URL ?? "http://localhost:3000";
    const url = `${base}/portal/reset-password?email=${encodeURIComponent(email)}&token=${encodeURIComponent(token)}`;
    await sendEmail({
      to: email,
      subject: "Password Reset Request",
      text: `Use this link to reset your portal password (valid for 1 hour): ${url}`,
    });
  }

  redirect(buildRedirect({ ok: "If an account exists, password reset instructions have been sent." }));
}

interface Props {
  searchParams: Promise<{ ok?: string; error?: string }>;
}

export default async function ForgotPasswordPage({ searchParams }: Props) {
  const { ok, error } = await searchParams;

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-white/15 dark:bg-slate-900">
        <h1 className="text-xl font-bold text-navy dark:text-white">Forgot Password</h1>
        <p className="mt-1 text-sm text-muted-light dark:text-gray-300">
          Enter your email and we will send reset instructions.
        </p>

        {ok && (
          <p className="mt-3 rounded border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-950/20 dark:text-emerald-300">
            {ok}
          </p>
        )}
        {error && (
          <p className="mt-3 rounded border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-500/40 dark:bg-rose-950/20 dark:text-rose-300">
            {error}
          </p>
        )}

        <form action={requestResetAction} className="mt-4 space-y-3">
          <input name="email" type="email" placeholder="Email" className="w-full rounded border border-gray-300 px-3 py-2 text-sm" required />
          <button className="w-full rounded bg-navy px-3 py-2 font-semibold text-white">Send Reset Link</button>
        </form>

        <p className="mt-4 text-sm text-muted-light dark:text-gray-300">
          Back to{" "}
          <Link href="/portal/login" className="font-semibold text-primary hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
