import Link from "next/link";
import RoleShell from "@/components/portal/RoleShell";
import { requireRole } from "@/lib/auth/rbac";
import { prisma } from "@/lib/prisma";

async function getStats() {
  const [admins, users, auditEvents] = await Promise.all([
    prisma.user.count({ where: { role: "admin" } }),
    prisma.user.count(),
    prisma.auditLog.count(),
  ]);

  return { admins, users, auditEvents };
}

export default async function SuperAdminDashboardPage() {
  await requireRole("super_admin");
  const stats = await getStats();

  return (
    <RoleShell role="super_admin" title="Super Admin Dashboard">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 p-4 dark:border-white/15">
          <p className="text-xs uppercase tracking-[0.18em] text-muted-light dark:text-gray-300">Admin Accounts</p>
          <p className="mt-2 text-3xl font-bold text-navy dark:text-white">{stats.admins}</p>
        </div>
        <div className="rounded-xl border border-gray-200 p-4 dark:border-white/15">
          <p className="text-xs uppercase tracking-[0.18em] text-muted-light dark:text-gray-300">Total Users</p>
          <p className="mt-2 text-3xl font-bold text-navy dark:text-white">{stats.users}</p>
        </div>
        <div className="rounded-xl border border-gray-200 p-4 dark:border-white/15">
          <p className="text-xs uppercase tracking-[0.18em] text-muted-light dark:text-gray-300">Audit Events</p>
          <p className="mt-2 text-3xl font-bold text-navy dark:text-white">{stats.auditEvents}</p>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-gray-200 p-4 dark:border-white/15">
        <p className="text-sm text-navy dark:text-white">
          Manage platform-wide settings and delegate operational actions through the admin workspace.
        </p>
        <Link href="/portal/admin/users" className="mt-3 inline-block text-sm font-semibold text-primary hover:underline">
          Open Users & Roles
        </Link>
      </div>
    </RoleShell>
  );
}
