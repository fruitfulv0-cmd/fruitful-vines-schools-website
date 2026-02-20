import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";
import { decryptTwoFactorSecret, encryptTwoFactorSecret } from "@/lib/auth/two-factor-crypto";
import { generateBase32Secret, generateOtpQrDataUrl, getOtpAuthUrl } from "@/lib/auth/totp";
import { isRoleTwoFactorRequired } from "@/lib/auth/two-factor-policy";

const bodySchema = z.object({
  rotate: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id || !session.user.role) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!["super_admin", "admin", "hod", "teacher"].includes(session.user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const parsed = bodySchema.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { id: true, email: true, role: true, twoFactorEnabled: true, twoFactorSecretEncrypted: true },
    });
    if (!user) return NextResponse.json({ error: "User not found." }, { status: 404 });

    const needsRequiredSetup =
      isRoleTwoFactorRequired(user.role) &&
      (!user.twoFactorEnabled || !user.twoFactorSecretEncrypted);

    const shouldRotate = parsed.data.rotate || needsRequiredSetup || !user.twoFactorSecretEncrypted;

    const secret = shouldRotate ? generateBase32Secret() : null;
    const encrypted = secret ? encryptTwoFactorSecret(secret) : user.twoFactorSecretEncrypted;
    if (!encrypted) {
      return NextResponse.json({ error: "Could not initialize 2FA setup." }, { status: 400 });
    }

    if (shouldRotate) {
      await prisma.user.update({
        where: { id: user.id },
        data: {
          twoFactorEnabled: false,
          twoFactorSecretEncrypted: encrypted,
          twoFactorVerifiedAt: null,
          twoFactorBackupCodesHashed: [],
        },
      });
    }

    const plainSecret = secret ?? decryptTwoFactorSecret(encrypted);
    const otpAuthUrl = getOtpAuthUrl({
      issuer: process.env.SCHOOL_NAME ?? "Fruitful Vines Schools",
      accountName: user.email,
      secret: plainSecret,
    });
    const qrDataUrl = await generateOtpQrDataUrl(otpAuthUrl);

    return NextResponse.json({
      otpAuthUrl,
      qrDataUrl,
      manualKey: plainSecret,
    });
  } catch (error) {
    console.error("[2fa/setup]", error);
    return NextResponse.json({ error: "Could not initialize 2FA setup." }, { status: 500 });
  }
}
