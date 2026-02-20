import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: "super_admin" | "admin" | "hod" | "teacher" | "student" | "parent";
    } & DefaultSession["user"];
  }

  interface User {
    role?: "super_admin" | "admin" | "hod" | "teacher" | "student" | "parent";
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: "super_admin" | "admin" | "hod" | "teacher" | "student" | "parent";
  }
}
