import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/config";
import type { Role } from "@/lib/auth/rbac";
import { portalHomeForRole } from "@/lib/auth/redirect";
import TwoFactorGateClient from "./TwoFactorGateClient";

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
    <TwoFactorGateClient
      role={session.user.role as Role}
      pending={pending}
      enrollmentRequired={enrollmentRequired}
    />
  );
}
