import { auth } from "./config";
import { redirect } from "next/navigation";

export type Role = "super_admin" | "admin" | "hod" | "teacher" | "student" | "parent";

/**
 * Server-side guard: redirects if user is not authenticated
 * or does not have one of the required roles.
 */
export async function requireAuth(allowedRoles?: Role[]) {
  const session = await auth();
  if (!session?.user || !session.user.role) redirect("/portal/login");

  if (session.user.twoFactorPending || session.user.twoFactorEnrollmentRequired) {
    redirect("/portal/2fa");
  }

  if (allowedRoles && !allowedRoles.includes(session.user.role as Role)) {
    redirect("/portal/unauthorized");
  }

  return session;
}

/** Returns the current session or null (no redirect) */
export async function getSession() {
  return auth();
}

export async function requireRole(...roles: Role[]) {
  return requireAuth(roles);
}

/** Check if session has any of the given roles */
export function hasRole(
  sessionRole: Role | undefined,
  allowed: Role[]
): boolean {
  return !!sessionRole && allowed.includes(sessionRole);
}
