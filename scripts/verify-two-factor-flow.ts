import { prisma } from "@/lib/prisma";
import { createUserTwoFactorBySuperAdmin, invalidateUserTwoFactorBySuperAdmin } from "@/lib/auth/two-factor-admin";

async function verifyForEmail(email: string) {
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, role: true, twoFactorEnabled: true, twoFactorSecretEncrypted: true },
  });
  if (!user) {
    return { email, ok: false, error: "User not found" };
  }

  const before = {
    twoFactorEnabled: user.twoFactorEnabled,
    hasSecret: Boolean(user.twoFactorSecretEncrypted),
  };

  const invalidated = await invalidateUserTwoFactorBySuperAdmin(user.id);
  const afterInvalidate = await prisma.user.findUnique({
    where: { id: user.id },
    select: { twoFactorEnabled: true, twoFactorSecretEncrypted: true },
  });

  const created = await createUserTwoFactorBySuperAdmin(user.id);
  const afterCreate = await prisma.user.findUnique({
    where: { id: user.id },
    select: { twoFactorEnabled: true, twoFactorSecretEncrypted: true },
  });

  return {
    email,
    role: user.role,
    before,
    invalidated,
    afterInvalidate: {
      twoFactorEnabled: afterInvalidate?.twoFactorEnabled ?? null,
      hasSecret: Boolean(afterInvalidate?.twoFactorSecretEncrypted),
    },
    created: {
      ok: created.ok,
      role: created.ok ? created.role : null,
    },
    afterCreate: {
      twoFactorEnabled: afterCreate?.twoFactorEnabled ?? null,
      hasSecret: Boolean(afterCreate?.twoFactorSecretEncrypted),
    },
  };
}

async function main() {
  const targets = [
    process.env.SUPER_ADMIN_EMAIL ?? "superadmin@fruitfulvines.edu.ng",
    process.env.ADMIN_EMAIL ?? "admin@fruitfulvines.edu.ng",
    process.env.HOD_EMAIL ?? "hod@fruitfulvines.edu.ng",
  ];

  const result = await Promise.all(targets.map((email) => verifyForEmail(email)));
  console.log(JSON.stringify(result, null, 2));
}

main()
  .catch((error) => {
    console.error("[verify-two-factor-flow] failed", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
