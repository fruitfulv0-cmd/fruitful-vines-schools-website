import bcrypt from "bcryptjs";
import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

const passwordComplexity = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

function buildRedirect(params: { email?: string; token?: string; ok?: string; error?: string }) {
  const query = new URLSearchParams();
  if (params.email) query.set("email", params.email);
  if (params.token) query.set("token", params.token);
  if (params.ok) query.set("ok", params.ok);
  if (params.error) query.set("error", params.error);
  return `/portal/reset-password${query.toString() ? `?${query.toString()}` : ""}`;
}

async function resetPasswordAction(formData: FormData) {
  "use server";
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const token = String(formData.get("token") ?? "").trim();
  const newPassword = String(formData.get("newPassword") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  if (!email || !token) {
    redirect(buildRedirect({ error: "Invalid reset link." }));
  }
  if (newPassword !== confirmPassword) {
    redirect(buildRedirect({ email, token, error: "Password confirmation does not match." }));
  }
  if (!passwordComplexity.test(newPassword)) {
    redirect(buildRedirect({ email, token, error: "Password must have uppercase, lowercase, number, and 8+ characters." }));
  }

  const verification = await prisma.verificationToken.findUnique({
    where: {
      identifier_token: {
        identifier: email,
        token,
      },
    },
  });
  if (!verification || verification.expires < new Date()) {
    redirect(buildRedirect({ error: "Reset token is invalid or expired." }));
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });
  if (!user) {
    redirect(buildRedirect({ error: "User account not found." }));
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);
  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        mustChangePassword: false,
      },
    });
    await tx.verificationToken.delete({
      where: {
        identifier_token: {
          identifier: email,
          token,
        },
      },
    });
  });

  redirect(buildRedirect({ ok: "Password reset successful. Sign in with your new password." }));
}

interface Props {
  searchParams: Promise<{
    email?: string;
    token?: string;
    ok?: string;
    error?: string;
  }>;
}

export default async function ResetPasswordPage({ searchParams }: Props) {
  const { email, token, ok, error } = await searchParams;
  const hasToken = Boolean(email && token);

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-white/15 dark:bg-slate-900">
        <h1 className="text-xl font-bold text-navy dark:text-white">Reset Password</h1>
        <p className="mt-1 text-sm text-muted-light dark:text-gray-300">
          Set a new password for your portal account.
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

        {hasToken ? (
          <form action={resetPasswordAction} className="mt-4 space-y-3">
            <input type="hidden" name="email" value={email} />
            <input type="hidden" name="token" value={token} />
            <input name="newPassword" type="password" placeholder="New password" className="w-full rounded border border-gray-300 px-3 py-2 text-sm" required />
            <input name="confirmPassword" type="password" placeholder="Confirm new password" className="w-full rounded border border-gray-300 px-3 py-2 text-sm" required />
            <button className="w-full rounded bg-navy px-3 py-2 font-semibold text-white">Reset Password</button>
          </form>
        ) : (
          <p className="mt-4 text-sm text-muted-light dark:text-gray-300">
            Missing reset token. Request a new link from the forgot-password page.
          </p>
        )}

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
