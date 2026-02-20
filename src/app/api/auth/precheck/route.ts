import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { clearFailures, isLimited, recordFailure } from "@/lib/auth/rate-limit";
import { hasTwoFactorProvisioned, isRoleTwoFactorRequired, shouldRequireTwoFactor } from "@/lib/auth/two-factor-policy";

const precheckSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const payload = precheckSchema.safeParse(await req.json());
    if (!payload.success) {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }

    const email = payload.data.email.toLowerCase();
    const password = payload.data.password;
    const key = email;

    if (await isLimited(key)) {
      return NextResponse.json(
        { error: "Account locked after 5 failed attempts. Contact admin to unlock.", code: "ACCOUNT_LOCKED" },
        { status: 423 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        role: true,
        isActive: true,
        passwordHash: true,
        twoFactorEnabled: true,
        twoFactorSecretEncrypted: true,
      },
    });

    if (!user || !user.isActive) {
      await recordFailure(key);
      return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      await recordFailure(key);
      return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
    }

    await clearFailures(key);

    const requiresTwoFactor = shouldRequireTwoFactor({
      role: user.role,
      twoFactorEnabled: user.twoFactorEnabled,
      twoFactorSecretEncrypted: user.twoFactorSecretEncrypted,
    });
    const requiresEnrollment =
      isRoleTwoFactorRequired(user.role) &&
      !hasTwoFactorProvisioned({
        twoFactorEnabled: user.twoFactorEnabled,
        twoFactorSecretEncrypted: user.twoFactorSecretEncrypted,
      });

    return NextResponse.json({
      requiresTwoFactor,
      requiresEnrollment,
      code: requiresEnrollment
        ? "TWO_FACTOR_ENROLLMENT_REQUIRED"
        : requiresTwoFactor
        ? "TWO_FACTOR_REQUIRED"
        : "OK",
    });
  } catch (error) {
    console.error("[auth/precheck]", error);
    return NextResponse.json({ error: "Unable to validate credentials." }, { status: 500 });
  }
}
