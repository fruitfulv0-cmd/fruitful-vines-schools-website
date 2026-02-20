import Link from "next/link";
import RoleShell from "@/components/portal/RoleShell";
import { requireRole } from "@/lib/auth/rbac";
import { prisma } from "@/lib/prisma";

export default async function ParentDashboardPage() {
  const session = await requireRole("parent");

  const parent = await prisma.parentProfile.findUnique({
    where: { userId: session.user.id },
    include: {
      children: {
        include: {
          studentProfile: {
            include: { classRoom: true },
          },
        },
      },
    },
  });

  const children = parent?.children.map((row) => row.studentProfile) ?? [];

  return (
    <RoleShell role="parent" title="Parent Dashboard">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 p-4 dark:border-white/15">
          <p className="text-xs uppercase tracking-[0.18em] text-muted-light dark:text-gray-300">Linked Children</p>
          <p className="mt-2 text-3xl font-bold text-navy dark:text-white">{children.length}</p>
        </div>
        <Link href="/portal/parent/results" className="rounded-xl border border-gray-200 p-4 hover:bg-gray-50 dark:border-white/15 dark:hover:bg-white/5">
          <p className="font-semibold text-navy dark:text-white">View Results</p>
          <p className="mt-1 text-sm text-muted-light dark:text-gray-300">Track performance by term.</p>
        </Link>
        <Link href="/portal/parent/fees" className="rounded-xl border border-gray-200 p-4 hover:bg-gray-50 dark:border-white/15 dark:hover:bg-white/5">
          <p className="font-semibold text-navy dark:text-white">Manage Fees</p>
          <p className="mt-1 text-sm text-muted-light dark:text-gray-300">Upload and monitor fee evidence.</p>
        </Link>
      </div>

      <div className="mt-6 rounded-xl border border-gray-200 p-4 dark:border-white/15">
        <h2 className="font-semibold text-navy dark:text-white">My Wards</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {children.map((child) => (
            <li key={child.id} className="rounded border border-gray-200 px-3 py-2 dark:border-white/10">
              {child.fullName} · {child.classRoom?.name ?? "No class assigned"} · {child.admissionNumber}
            </li>
          ))}
          {children.length === 0 && (
            <p className="text-sm text-muted-light dark:text-gray-300">No linked student records yet.</p>
          )}
        </ul>
      </div>
    </RoleShell>
  );
}
