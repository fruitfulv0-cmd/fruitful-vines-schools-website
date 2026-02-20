import Link from "next/link";
import { auth } from "@/lib/auth/config";
import RoleShell from "@/components/portal/RoleShell";
import type { Role } from "@/lib/auth/rbac";

export default async function UnauthorizedPage() {
  const session = await auth();
  const role = (session?.user?.role || "student") as Role;

  return (
    <RoleShell role={role} title="Unauthorized Access" hideSidebar>
      <div className="py-20">
        <div className="portal-panel mx-auto max-w-xl p-8 text-center">
          <h2 className="font-display text-3xl font-bold text-navy dark:text-white">Unauthorized</h2>
          <p className="mt-3 text-sm text-muted-light dark:text-gray-300">
            You do not have permission to access this page.
          </p>
          <Link href="/portal" className="brand-btn-primary mt-6 inline-block">
            Go to portal home
          </Link>
        </div>
      </div>
    </RoleShell>
  );
}
