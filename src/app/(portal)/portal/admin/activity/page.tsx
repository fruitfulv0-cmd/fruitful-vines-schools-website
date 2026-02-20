import RoleShell from "@/components/portal/RoleShell";
import { requireAuth } from "@/lib/auth/rbac";
import { calculateResultTotal } from "@/lib/portal/results";
import { prisma } from "@/lib/prisma";

interface Props {
  searchParams: Promise<{
    studentId?: string;
  }>;
}

type TimelineEvent = {
  at: Date;
  title: string;
  detail: string;
};

export default async function PortalAdminActivityPage({ searchParams }: Props) {
  const session = await requireAuth(["admin", "super_admin"]);
  const filters = await searchParams;

  const students = await prisma.studentProfile.findMany({
    orderBy: { fullName: "asc" },
    select: {
      id: true,
      fullName: true,
      admissionNumber: true,
      classRoom: { select: { name: true } },
    },
  });
  const selectedStudentId = filters.studentId ?? students[0]?.id ?? "";
  const selectedStudent = students.find((row) => row.id === selectedStudentId) ?? null;

  let timeline: TimelineEvent[] = [];
  if (selectedStudent) {
    const [results, attendance, fees] = await Promise.all([
      prisma.result.findMany({
        where: { studentProfileId: selectedStudent.id },
        include: {
          subject: { select: { name: true } },
          term: { select: { name: true } },
          session: { select: { name: true } },
          batchUpload: { select: { status: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
      prisma.attendanceRecord.findMany({
        where: { studentProfileId: selectedStudent.id },
        include: {
          term: { select: { name: true } },
          session: { select: { name: true } },
        },
        orderBy: { date: "desc" },
        take: 50,
      }),
      prisma.feeEvidence.findMany({
        where: { studentProfileId: selectedStudent.id },
        include: {
          term: { select: { name: true } },
          session: { select: { name: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
    ]);

    timeline = [
      ...results.map((row) => ({
        at: row.createdAt,
        title: "Result Record",
        detail: `${row.subject.name}: ${calculateResultTotal(row).toFixed(2)} (${row.session.name} / ${row.term.name}) [${row.batchUpload?.status ?? "LEGACY"}]`,
      })),
      ...attendance.map((row) => ({
        at: row.date,
        title: "Attendance",
        detail: `${row.status} (${row.session.name} / ${row.term.name})`,
      })),
      ...fees.map((row) => ({
        at: row.createdAt,
        title: "Fee Evidence",
        detail: `${row.reference} · ${row.category} · ${row.status} (${row.session.name} / ${row.term.name})`,
      })),
    ].sort((a, b) => b.at.getTime() - a.at.getTime());
  }

  return (
    <RoleShell role={session.user.role} title="Student Activity Timeline">
      <form method="GET" className="grid gap-2 rounded-xl border border-gray-200 p-4 text-sm dark:border-white/15 sm:grid-cols-2">
        <select name="studentId" defaultValue={selectedStudentId} className="rounded border border-gray-300 px-3 py-2" required>
          {students.map((row) => (
            <option key={row.id} value={row.id}>
              {row.fullName} ({row.admissionNumber}) {row.classRoom?.name ? `- ${row.classRoom.name}` : ""}
            </option>
          ))}
        </select>
        <button className="rounded bg-navy px-3 py-2 font-semibold text-white">Load Timeline</button>
      </form>

      <div className="mt-6 rounded-xl border border-gray-200 p-4 dark:border-white/15">
        <h2 className="font-semibold text-navy dark:text-white">
          {selectedStudent ? `${selectedStudent.fullName} Activity` : "No student selected"}
        </h2>
        <ul className="mt-3 space-y-2 text-sm">
          {timeline.map((event, idx) => (
            <li key={`${event.title}-${event.at.toISOString()}-${idx}`} className="rounded border border-gray-200 px-3 py-2 dark:border-white/10">
              <p className="font-medium text-navy dark:text-white">{event.title}</p>
              <p className="text-xs text-gray-500">{event.detail}</p>
              <p className="text-xs text-gray-400">{event.at.toLocaleString()}</p>
            </li>
          ))}
          {timeline.length === 0 && (
            <p className="text-sm text-muted-light dark:text-gray-300">No timeline events found for this student.</p>
          )}
        </ul>
      </div>
    </RoleShell>
  );
}
