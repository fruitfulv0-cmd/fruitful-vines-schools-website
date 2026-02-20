import { requireAuth } from "@/lib/auth/rbac";
import RoleShell from "@/components/portal/RoleShell";
import { prisma } from "@/lib/prisma";

async function getStats() {
  const [users, students, teachers, announcements, pendingFees, approvedFees, rejectedFees, subjectRegistrations] = await Promise.all([
    prisma.user.count(),
    prisma.studentProfile.count(),
    prisma.teacherProfile.count(),
    prisma.announcement.count(),
    prisma.feeEvidence.count({ where: { status: "PENDING" } }),
    prisma.feeEvidence.count({ where: { status: "APPROVED" } }),
    prisma.feeEvidence.count({ where: { status: "REJECTED" } }),
    prisma.subjectRegistration.count({ where: { status: "REGISTERED" } }),
  ]);

  return { users, students, teachers, announcements, pendingFees, approvedFees, rejectedFees, subjectRegistrations };
}

export default async function PortalAdminDashboardPage() {
  const session = await requireAuth(["admin", "super_admin"]);
  const stats = await getStats();

  const cards = [
    { label: "Users", value: stats.users },
    { label: "Students", value: stats.students },
    { label: "Teachers", value: stats.teachers },
    { label: "Announcements", value: stats.announcements },
    { label: "Fees Pending", value: stats.pendingFees },
    { label: "Fees Approved", value: stats.approvedFees },
    { label: "Fees Rejected", value: stats.rejectedFees },
    { label: "Subject Registrations", value: stats.subjectRegistrations },
  ];

  return (
    <RoleShell role={session.user.role} title="Admin Dashboard">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="rounded-xl border border-gray-200 p-4 dark:border-white/15">
            <p className="text-xs uppercase tracking-[0.18em] text-muted-light dark:text-gray-300">{card.label}</p>
            <p className="mt-2 text-3xl font-bold text-navy dark:text-white">{card.value}</p>
          </div>
        ))}
      </div>
    </RoleShell>
  );
}
