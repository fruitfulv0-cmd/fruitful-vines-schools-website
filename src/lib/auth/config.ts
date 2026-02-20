import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import type { Adapter } from "next-auth/adapters";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { clearFailures, isLimited, recordFailure } from "@/lib/auth/rate-limit";
import { hasTwoFactorProvisioned, shouldRequireTwoFactor } from "@/lib/auth/two-factor-policy";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  twoFactorCode: z.string().optional(),
});

export const { handlers, auth, signIn, signOut, unstable_update } = NextAuth({
  adapter: PrismaAdapter(prisma) as Adapter,
  session: {
    strategy: "jwt",
    maxAge: Number(process.env.SESSION_MAX_AGE_SECONDS) || 3600, // 1 hour default
  },

  pages: {
    signIn: "/portal/login",
    error: "/portal/login",
  },

  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },

      async authorize(credentials, request) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const { email, password } = parsed.data;
        const key = email.toLowerCase();

        if (await isLimited(key)) return null;

        try {
          const user = await prisma.user.findUnique({
            where: { email: email.toLowerCase() },
            select: {
              id: true,
              email: true,
              role: true,
              firstName: true,
              lastName: true,
              isActive: true,
              passwordHash: true,
              twoFactorEnabled: true,
              twoFactorSecretEncrypted: true,
              mustChangePassword: true,
            },
          });
          if (!user || !user.isActive) {
            await recordFailure(key);
            return null;
          }

          const valid = await bcrypt.compare(password, user.passwordHash);
          if (!valid) {
            await recordFailure(key);
            return null;
          }

          const requiresTwoFactor = shouldRequireTwoFactor({
            role: user.role,
            twoFactorEnabled: user.twoFactorEnabled,
            twoFactorSecretEncrypted: user.twoFactorSecretEncrypted,
          });

          const hasProvisionedTwoFactor = hasTwoFactorProvisioned({
            twoFactorEnabled: user.twoFactorEnabled,
            twoFactorSecretEncrypted: user.twoFactorSecretEncrypted,
          });

          await clearFailures(key);

          return {
            id: user.id,
            email: user.email,
            name: `${user.firstName} ${user.lastName}`,
            role: user.role,
            twoFactorPending: requiresTwoFactor && hasProvisionedTwoFactor,
            twoFactorEnrollmentRequired: requiresTwoFactor && !hasProvisionedTwoFactor,
            mustChangePassword: user.mustChangePassword,
          };
        } catch (error) {
          console.error("[auth][authorize] database lookup failed", error);
          await recordFailure(key);
          return null;
        }
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role?: string }).role;
        token.twoFactorPending = Boolean((user as { twoFactorPending?: boolean }).twoFactorPending);
        token.twoFactorEnrollmentRequired = Boolean(
          (user as { twoFactorEnrollmentRequired?: boolean }).twoFactorEnrollmentRequired
        );
        token.mustChangePassword = Boolean((user as { mustChangePassword?: boolean }).mustChangePassword);
      }

      if (trigger === "update" && session?.user) {
        if (typeof session.user.twoFactorPending === "boolean") {
          token.twoFactorPending = session.user.twoFactorPending;
        }
        if (typeof session.user.twoFactorEnrollmentRequired === "boolean") {
          token.twoFactorEnrollmentRequired = session.user.twoFactorEnrollmentRequired;
        }
        if (typeof session.user.mustChangePassword === "boolean") {
          token.mustChangePassword = session.user.mustChangePassword;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = String(token.id ?? "");
        session.user.role = ((token.role as "super_admin" | "admin" | "hod" | "teacher" | "student" | "parent" | undefined) ?? "student");
        session.user.twoFactorPending = Boolean(token.twoFactorPending);
        session.user.twoFactorEnrollmentRequired = Boolean(token.twoFactorEnrollmentRequired);
        session.user.mustChangePassword = Boolean(token.mustChangePassword);
      }
      return session;
    },
  },
});
