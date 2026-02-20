import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/auth/rbac";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/portal/audit";
import { portalHomeForRole } from "@/lib/auth/redirect";
import { unstable_update } from "@/lib/auth/config";

const passwordComplexity = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

function buildRedirect(error?: string) {
  const params = new URLSearchParams();
  if (error) params.set("error", error);
  return `/portal/change-password${params.toString() ? `?${params.toString()}` : ""}`;
}

async function updatePasswordAction(formData: FormData) {
  "use server";
  const session = await requireAuth();
  const currentPassword = String(formData.get("currentPassword") ?? "");
  const newPassword = String(formData.get("newPassword") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  if (!currentPassword || !newPassword || !confirmPassword) {
    redirect(buildRedirect("All password fields are required."));
  }
  if (newPassword !== confirmPassword) {
    redirect(buildRedirect("New password and confirmation do not match."));
  }
  if (!passwordComplexity.test(newPassword)) {
    redirect(buildRedirect("Password must have uppercase, lowercase, number, and 8+ characters."));
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, passwordHash: true, role: true },
  });
  if (!user) {
    redirect(buildRedirect("User account not found."));
  }

  const validCurrent = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!validCurrent) {
    redirect(buildRedirect("Current password is incorrect."));
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);
  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordHash,
      mustChangePassword: false,
    },
  });

  await logAudit({
    actorUserId: user.id,
    action: "CHANGE_PASSWORD_INITIAL",
    metadataJson: { forcedChange: true },
  });

  await unstable_update({
    user: {
      mustChangePassword: false,
    },
  });

  redirect(portalHomeForRole(user.role));
}

interface Props {
  searchParams: Promise<{ error?: string }>;
}

export default async function ChangePasswordPage({ searchParams }: Props) {
  const session = await requireAuth();
  const { error } = await searchParams;

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-white/15 dark:bg-slate-900">
        <h1 className="text-xl font-bold text-navy dark:text-white">Change Initial Password</h1>
        <p className="mt-1 text-sm text-muted-light dark:text-gray-300">
          Welcome {session.user.name}. You must change your initial password before continuing.
        </p>

        {error && (
          <p className="mt-3 rounded border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-500/40 dark:bg-rose-950/20 dark:text-rose-300">
            {error}
          </p>
        )}

        <form action={updatePasswordAction} className="mt-4 space-y-3">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">Current Password</label>
            <input name="currentPassword" type="password" className="w-full rounded border border-gray-300 px-3 py-2 text-sm" required />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">New Password</label>
            <input name="newPassword" type="password" className="w-full rounded border border-gray-300 px-3 py-2 text-sm" required />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">Confirm New Password</label>
            <input name="confirmPassword" type="password" className="w-full rounded border border-gray-300 px-3 py-2 text-sm" required />
          </div>
          <button className="w-full rounded bg-navy px-3 py-2 font-semibold text-white">Update Password</button>
        </form>
      </div>
    </div>
  );
}
