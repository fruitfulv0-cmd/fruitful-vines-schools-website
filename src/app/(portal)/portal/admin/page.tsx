import { requireRole } from "@/lib/auth/rbac";
import RoleShell from "@/components/portal/RoleShell";
import { prisma } from "@/lib/prisma";

async function getStats() {
  const [users, students, teachers, announcements] = await Promise.all([
    prisma.user.count(),
    prisma.studentProfile.count(),
    prisma.teacherProfile.count(),
    prisma.announcement.count(),
  ]);

  return { users, students, teachers, announcements };
}

export default async function PortalAdminDashboardPage() {
  await requireRole("admin");
  const stats = await getStats();

  const cards = [
    { label: "Users", value: stats.users },
    { label: "Students", value: stats.students },
    { label: "Teachers", value: stats.teachers },
    { label: "Announcements", value: stats.announcements },
  ];

  return (
    <RoleShell role="admin" title="Admin Dashboard">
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
