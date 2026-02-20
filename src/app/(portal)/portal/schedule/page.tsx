import RoleShell from "@/components/portal/RoleShell";
import { requireAuth } from "@/lib/auth/rbac";
import { getHodDepartmentScope } from "@/lib/portal/departments";
import { prisma } from "@/lib/prisma";

async function getClassScopeForUser(role: string, userId: string) {
  if (role === "student") {
    const student = await prisma.studentProfile.findUnique({
      where: { userId },
      select: { classId: true },
    });
    return student?.classId ? [student.classId] : [];
  }

  if (role === "parent") {
    const parent = await prisma.parentProfile.findUnique({
      where: { userId },
      include: {
        children: {
          select: {
            studentProfile: {
              select: { classId: true },
            },
          },
        },
      },
    });
    if (!parent) return [];
    return parent.children
      .map((row) => row.studentProfile.classId)
      .filter((value): value is string => Boolean(value));
  }

  if (role === "teacher") {
    const teacherProfile = await prisma.teacherProfile.findUnique({
      where: { userId },
      select: { id: true },
    });
    if (!teacherProfile) return [];
    const rows = await prisma.teacherClassAssignment.findMany({
      where: { teacherProfileId: teacherProfile.id },
      select: { classId: true },
    });
    return rows.map((row) => row.classId);
  }

  if (role === "hod") {
    const { classIds } = await getHodDepartmentScope(userId);
    return classIds;
  }

  return [];
}

export default async function PortalSchedulePage() {
  const session = await requireAuth(["super_admin", "admin", "hod", "teacher", "student", "parent"]);
  const isAdminLike = session.user.role === "super_admin" || session.user.role === "admin";
  const classScope = isAdminLike ? [] : await getClassScopeForUser(session.user.role, session.user.id);

  const events = await prisma.scheduleEvent.findMany({
    where: isAdminLike
      ? {}
      : classScope.length > 0
      ? {
          OR: [{ classId: null }, { classId: { in: classScope } }],
        }
      : {
          classId: null,
        },
    include: {
      session: { select: { name: true } },
      term: { select: { name: true } },
      classRoom: { select: { name: true } },
    },
    orderBy: { eventDate: "asc" },
    take: 120,
  });

  return (
    <RoleShell role={session.user.role} title="Exam & Activity Schedule">
      <p className="text-sm text-muted-light dark:text-gray-300">
        Upcoming academic events, exams, and activities.
      </p>
      <div className="mt-4 space-y-2">
        {events.map((event) => (
          <article key={event.id} className="rounded border border-gray-200 px-3 py-3 dark:border-white/10">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold text-navy dark:text-white">{event.title}</p>
              <span className="rounded bg-primary/10 px-2 py-1 text-xs font-semibold text-primary">{event.category}</span>
            </div>
            <p className="mt-1 text-xs text-gray-500">
              {new Date(event.eventDate).toLocaleString()} · {event.session.name}
              {event.term ? ` · ${event.term.name}` : ""}
              {event.classRoom ? ` · ${event.classRoom.name}` : " · All classes"}
            </p>
            {event.description && <p className="mt-1 text-sm text-muted-light dark:text-gray-300">{event.description}</p>}
          </article>
        ))}
        {events.length === 0 && (
          <p className="text-sm text-muted-light dark:text-gray-300">No upcoming events.</p>
        )}
      </div>
    </RoleShell>
  );
}
