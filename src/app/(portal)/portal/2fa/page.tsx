import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/config";
import type { Role } from "@/lib/auth/rbac";
import { portalHomeForRole } from "@/lib/auth/redirect";
import TwoFactorGateClient from "./TwoFactorGateClient";
import RoleShell from "@/components/portal/RoleShell";

export default async function PortalTwoFactorPage() {
  const session = await auth();
  if (!session?.user?.id || !session.user.role) {
    redirect("/portal/login");
  }

  const pending = Boolean(session.user.twoFactorPending);
  const enrollmentRequired = Boolean(session.user.twoFactorEnrollmentRequired);
  if (!pending && !enrollmentRequired) {
    redirect(portalHomeForRole(session.user.role as Role));
  }

  return (
    <RoleShell role={session.user.role as Role} title="Two-Factor Authentication" hideSidebar>
      <TwoFactorGateClient
        role={session.user.role as Role}
        pending={pending}
        enrollmentRequired={enrollmentRequired}
      />
    </RoleShell>
  );
}
