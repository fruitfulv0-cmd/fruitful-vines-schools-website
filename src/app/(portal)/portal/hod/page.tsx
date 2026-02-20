import Link from "next/link";
import RoleShell from "@/components/portal/RoleShell";
import { requireRole } from "@/lib/auth/rbac";

export default async function HodDashboardPage() {
  await requireRole("hod");

  return (
    <RoleShell role="hod" title="Head of Department Dashboard">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-200 p-4 dark:border-white/15">
          <p className="text-xs uppercase tracking-[0.18em] text-muted-light dark:text-gray-300">Results Workflow</p>
          <p className="mt-2 text-sm text-navy dark:text-white">
            Review department result batches and publish from HoD tools.
          </p>
          <Link href="/portal/hod/results" className="mt-3 inline-block text-sm font-semibold text-primary hover:underline">
            Open Result Review
          </Link>
        </div>

        <div className="rounded-xl border border-gray-200 p-4 dark:border-white/15">
          <p className="text-xs uppercase tracking-[0.18em] text-muted-light dark:text-gray-300">Academic Oversight</p>
          <p className="mt-2 text-sm text-navy dark:text-white">
            Monitor sessions, terms, classes, and subject distribution.
          </p>
          <Link href="/portal/hod/academics" className="mt-3 inline-block text-sm font-semibold text-primary hover:underline">
            Open Academics
          </Link>
        </div>
      </div>
    </RoleShell>
  );
}
