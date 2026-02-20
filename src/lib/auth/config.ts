import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import type { Adapter } from "next-auth/adapters";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { clearFailures, isLimited, recordFailure } from "@/lib/auth/rate-limit";
import { verifyTotp } from "@/lib/auth/totp";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  twoFactorCode: z.string().optional(),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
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

        const { email, password, twoFactorCode } = parsed.data;
        const ip = request?.headers?.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
        const key = `${email.toLowerCase()}:${ip}`;

        if (await isLimited(key)) return null;

        try {
          const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
          if (!user || !user.isActive) {
            await recordFailure(key);
            return null;
          }

          const valid = await bcrypt.compare(password, user.passwordHash);
          if (!valid) {
            await recordFailure(key);
            return null;
          }

          if (
            user.twoFactorEnabled &&
            ["super_admin", "admin", "hod", "teacher"].includes(user.role)
          ) {
            if (!user.twoFactorSecret || !twoFactorCode || !verifyTotp(user.twoFactorSecret, twoFactorCode)) {
              await recordFailure(key);
              return null;
            }
          }

          await clearFailures(key);

          return {
            id: user.id,
            email: user.email,
            name: `${user.firstName} ${user.lastName}`,
            role: user.role,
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
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role?: string }).role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = String(token.id ?? "");
        session.user.role = ((token.role as "super_admin" | "admin" | "hod" | "teacher" | "student" | "parent" | undefined) ?? "student");
      }
      return session;
    },
  },
});
