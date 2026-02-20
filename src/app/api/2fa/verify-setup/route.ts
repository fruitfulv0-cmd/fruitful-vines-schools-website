import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth, unstable_update } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";
import { decryptTwoFactorSecret } from "@/lib/auth/two-factor-crypto";
import { generateBackupCodes, hashBackupCodes, verifyTotp } from "@/lib/auth/totp";
import { isRoleTwoFactorRequired } from "@/lib/auth/two-factor-policy";

const bodySchema = z.object({
  code: z.string().min(1),
});

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id || !session.user.role) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!["super_admin", "admin", "hod", "teacher"].includes(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const parsed = bodySchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid code." }, { status: 400 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      role: true,
      twoFactorSecretEncrypted: true,
    },
  });
  if (!user) return NextResponse.json({ error: "User not found." }, { status: 404 });
  if (!user.twoFactorSecretEncrypted) {
    return NextResponse.json({ error: "Start setup first." }, { status: 400 });
  }

  const secret = decryptTwoFactorSecret(user.twoFactorSecretEncrypted);
  const valid = verifyTotp(secret, parsed.data.code);
  if (!valid) {
    return NextResponse.json({ error: "Invalid authenticator code." }, { status: 400 });
  }

  const backupCodes = generateBackupCodes(10);
  const backupHashes = await hashBackupCodes(backupCodes);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      twoFactorEnabled: true,
      twoFactorVerifiedAt: new Date(),
      twoFactorBackupCodesHashed: backupHashes,
    },
  });

  if (isRoleTwoFactorRequired(user.role)) {
    await unstable_update({
      user: {
        twoFactorPending: false,
        twoFactorEnrollmentRequired: false,
      },
    });
  }

  return NextResponse.json({ ok: true, backupCodes });
}
