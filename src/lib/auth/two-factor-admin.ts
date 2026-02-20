import { prisma } from "@/lib/prisma";
import { isRoleTwoFactorRequired } from "@/lib/auth/two-factor-policy";

export async function createUserTwoFactorBySuperAdmin(userId: string) {
  const target = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, role: true },
  });
  if (!target || !isRoleTwoFactorRequired(target.role)) {
    return { ok: false as const, reason: "unsupported_role" as const };
  }

  await prisma.user.update({
    where: { id: userId },
    data: {
      twoFactorEnabled: false,
      twoFactorSecret: null,
      twoFactorSecretEncrypted: null,
      twoFactorVerifiedAt: null,
      twoFactorBackupCodesHashed: [],
    },
  });

  return { ok: true as const, role: target.role };
}

export async function invalidateUserTwoFactorBySuperAdmin(userId: string) {
  const target = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, role: true },
  });
  if (!target || !isRoleTwoFactorRequired(target.role)) {
    return { ok: false as const, reason: "unsupported_role" as const };
  }

  await prisma.user.update({
    where: { id: userId },
    data: {
      twoFactorEnabled: false,
      twoFactorSecret: null,
      twoFactorSecretEncrypted: null,
      twoFactorVerifiedAt: null,
      twoFactorBackupCodesHashed: [],
    },
  });

  return { ok: true as const, role: target.role };
}
