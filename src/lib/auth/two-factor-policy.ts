import type { Role } from "@/lib/auth/rbac";

const REQUIRED_TWO_FACTOR_ROLES: Role[] = ["super_admin", "admin", "hod"];

export function isRoleTwoFactorRequired(role: Role) {
  return REQUIRED_TWO_FACTOR_ROLES.includes(role);
}

export function shouldRequireTwoFactor(params: {
  role: Role;
  twoFactorEnabled: boolean;
  twoFactorSecretEncrypted: string | null;
}) {
  if (isRoleTwoFactorRequired(params.role)) {
    return true;
  }
  return params.twoFactorEnabled && Boolean(params.twoFactorSecretEncrypted);
}

export function hasTwoFactorProvisioned(params: {
  twoFactorEnabled: boolean;
  twoFactorSecretEncrypted: string | null;
}) {
  return params.twoFactorEnabled && Boolean(params.twoFactorSecretEncrypted);
}
