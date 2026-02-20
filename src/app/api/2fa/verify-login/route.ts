import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth, unstable_update } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";
import { decryptTwoFactorSecret } from "@/lib/auth/two-factor-crypto";
import { verifyAndConsumeBackupCode, verifyTotp } from "@/lib/auth/totp";

const bodySchema = z.object({
  code: z.string().min(1),
});

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id || !session.user.role) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!session.user.twoFactorPending) {
    return NextResponse.json({ error: "2FA step is not pending." }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid code." }, { status: 400 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      twoFactorSecretEncrypted: true,
      twoFactorBackupCodesHashed: true,
    },
  });
  if (!user || !user.twoFactorSecretEncrypted) {
    return NextResponse.json({ error: "2FA setup is missing. Contact admin." }, { status: 409 });
  }

  const input = parsed.data.code.trim();
  let valid = false;

  if (/^\d{6}$/.test(input)) {
    const secret = decryptTwoFactorSecret(user.twoFactorSecretEncrypted);
    valid = verifyTotp(secret, input);
  }

  if (!valid) {
    const backupCheck = await verifyAndConsumeBackupCode(input, user.twoFactorBackupCodesHashed);
    if (backupCheck.valid) {
      valid = true;
      await prisma.user.update({
        where: { id: user.id },
        data: {
          twoFactorBackupCodesHashed: backupCheck.remaining,
        },
      });
    }
  }

  if (!valid) {
    return NextResponse.json({ error: "Invalid authenticator or backup code." }, { status: 400 });
  }

  await unstable_update({
    user: {
      twoFactorPending: false,
      twoFactorEnrollmentRequired: false,
    },
  });

  return NextResponse.json({ ok: true });
}
