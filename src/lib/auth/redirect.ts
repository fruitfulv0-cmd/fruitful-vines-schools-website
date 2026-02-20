import type { Role } from "@/lib/auth/rbac";

export function portalHomeForRole(role: Role) {
  if (role === "super_admin") return "/portal/superadmin";
  if (role === "admin") return "/portal/admin";
  if (role === "hod") return "/portal/hod";
  if (role === "teacher") return "/portal/teacher";
  if (role === "student") return "/portal/student";
  if (role === "parent") return "/portal/parent";
  return "/portal";
}
