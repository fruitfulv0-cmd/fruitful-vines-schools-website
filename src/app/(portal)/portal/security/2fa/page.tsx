import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import RoleShell from "@/components/portal/RoleShell";
import { requireAuth } from "@/lib/auth/rbac";
import { logAudit } from "@/lib/portal/audit";
import { prisma } from "@/lib/prisma";
import { generateBase32Secret, getOtpAuthUrl, verifyTotp } from "@/lib/auth/totp";
import { decryptTwoFactorSecret, encryptTwoFactorSecret } from "@/lib/auth/two-factor-crypto";
import { isRoleTwoFactorRequired } from "@/lib/auth/two-factor-policy";

async function generateSecretAction() {
  "use server";
  const session = await requireAuth(["super_admin", "admin", "hod", "teacher"]);
  const secret = generateBase32Secret();
  await prisma.user.update({
    where: { id: session.user.id },
    data: {
      twoFactorEnabled: false,
      twoFactorSecret: null,
      twoFactorSecretEncrypted: encryptTwoFactorSecret(secret),
      twoFactorVerifiedAt: null,
      twoFactorBackupCodesHashed: [],
    },
  });
  await logAudit({
    actorUserId: session.user.id,
    action: "GENERATE_2FA_SECRET",
  });
  revalidatePath("/portal/security/2fa");
}

async function enable2FaAction(formData: FormData) {
  "use server";
  const session = await requireAuth(["super_admin", "admin", "hod", "teacher"]);
  const code = String(formData.get("code") ?? "").trim();
  if (!code) return;

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { twoFactorSecretEncrypted: true },
  });
  if (!user?.twoFactorSecretEncrypted) return;
  const secret = decryptTwoFactorSecret(user.twoFactorSecretEncrypted);
  if (!verifyTotp(secret, code)) return;

  await prisma.user.update({
    where: { id: session.user.id },
    data: { twoFactorEnabled: true, twoFactorVerifiedAt: new Date() },
  });
  await logAudit({
    actorUserId: session.user.id,
    action: "ENABLE_2FA",
  });
  revalidatePath("/portal/security/2fa");
}

async function disable2FaAction() {
  "use server";
  const session = await requireAuth(["super_admin", "admin", "hod", "teacher"]);
  if (isRoleTwoFactorRequired(session.user.role)) return;
  await prisma.user.update({
    where: { id: session.user.id },
    data: {
      twoFactorEnabled: false,
      twoFactorSecret: null,
      twoFactorSecretEncrypted: null,
      twoFactorVerifiedAt: null,
      twoFactorBackupCodesHashed: [],
    },
  });
  await logAudit({
    actorUserId: session.user.id,
    action: "DISABLE_2FA",
  });
  revalidatePath("/portal/security/2fa");
}

export default async function TwoFactorSettingsPage() {
  const session = await requireAuth(["super_admin", "admin", "hod", "teacher"]);
  const role = session.user.role;
  if (!["super_admin", "admin", "hod", "teacher"].includes(role)) {
    redirect("/portal/unauthorized");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      email: true,
      twoFactorEnabled: true,
      twoFactorSecretEncrypted: true,
    },
  });
  if (!user) redirect("/portal/login");
  const requiredForRole = isRoleTwoFactorRequired(role);

  const decryptedSecret = user.twoFactorSecretEncrypted
    ? decryptTwoFactorSecret(user.twoFactorSecretEncrypted)
    : null;

  const otpUrl = decryptedSecret
    ? getOtpAuthUrl({
        issuer: process.env.SCHOOL_NAME ?? "Fruitful Vines Schools",
        accountName: user.email,
        secret: decryptedSecret,
      })
    : null;

  return (
    <RoleShell role={role} title="2FA Security" hideSidebar>
      <div className="rounded-xl border border-gray-200 p-4 dark:border-white/15">
        <p className="text-sm text-muted-light dark:text-gray-300">
          {requiredForRole
            ? "2FA is required for your role. If reset is needed, a Super Admin can invalidate and reprovision it."
            : "2FA is optional for this role."}
        </p>
        <p className="mt-2 text-sm font-semibold text-navy dark:text-white">
          Current status: {user.twoFactorEnabled ? "Enabled" : "Disabled"}
        </p>
      </div>

      {!user.twoFactorSecretEncrypted && (
        <form action={generateSecretAction} className="mt-4 rounded-xl border border-gray-200 p-4 dark:border-white/15">
          <p className="text-sm text-muted-light dark:text-gray-300">Step 1: Generate a 2FA secret for this account.</p>
          <button className="brand-btn-primary mt-3">Generate Secret</button>
        </form>
      )}

      {user.twoFactorSecretEncrypted && decryptedSecret && (
        <div className="mt-4 rounded-xl border border-gray-200 p-4 dark:border-white/15">
          <p className="text-sm text-muted-light dark:text-gray-300">
            Step 2: Add this secret to your authenticator app and verify.
          </p>
          <p className="mt-2 rounded bg-gray-100 px-3 py-2 font-mono text-xs text-gray-800 dark:bg-slate-800 dark:text-gray-200">
            {decryptedSecret}
          </p>
          <p className="mt-2 text-xs text-muted-light dark:text-gray-300 break-all">
            OTP URL: {otpUrl}
          </p>

          {!user.twoFactorEnabled ? (
            <form action={enable2FaAction} className="mt-3 flex items-center gap-2">
              <input
                name="code"
                placeholder="Enter 6-digit code"
                className="rounded border border-gray-300 px-3 py-2 text-sm"
                required
              />
              <button className="rounded bg-emerald-600 px-3 py-2 text-sm font-semibold text-white">Enable 2FA</button>
            </form>
          ) : !requiredForRole ? (
            <form action={disable2FaAction} className="mt-3">
              <button className="rounded bg-rose-600 px-3 py-2 text-sm font-semibold text-white">Disable 2FA</button>
            </form>
          ) : (
            <p className="mt-3 text-xs text-muted-light dark:text-gray-300">
              Disable is restricted for this role.
            </p>
          )}
        </div>
      )}
    </RoleShell>
  );
}
