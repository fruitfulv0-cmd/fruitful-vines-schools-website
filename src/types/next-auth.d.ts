import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: "super_admin" | "admin" | "hod" | "teacher" | "student" | "parent";
      twoFactorPending?: boolean;
      twoFactorEnrollmentRequired?: boolean;
      mustChangePassword?: boolean;
    } & DefaultSession["user"];
  }

  interface User {
    role?: "super_admin" | "admin" | "hod" | "teacher" | "student" | "parent";
    twoFactorPending?: boolean;
    twoFactorEnrollmentRequired?: boolean;
    mustChangePassword?: boolean;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: "super_admin" | "admin" | "hod" | "teacher" | "student" | "parent";
    twoFactorPending?: boolean;
    twoFactorEnrollmentRequired?: boolean;
    mustChangePassword?: boolean;
  }
}
