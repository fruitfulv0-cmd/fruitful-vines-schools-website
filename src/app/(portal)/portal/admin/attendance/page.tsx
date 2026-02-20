import Link from "next/link";
import RoleShell from "@/components/portal/RoleShell";
import { requireAuth } from "@/lib/auth/rbac";
import { prisma } from "@/lib/prisma";

interface Props {
  searchParams: Promise<{
    classId?: string;
    subjectId?: string;
    date?: string;
  }>;
}

export default async function AdminAttendancePage({ searchParams }: Props) {
  const session = await requireAuth(["admin", "super_admin"]);
  const filters = await searchParams;
  const classes = await prisma.classroom.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  const selectedClassId = filters.classId ?? "";
  const selectedSubjectId = filters.subjectId ?? "";
  const selectedDate = filters.date ?? "";
  const subjects = selectedClassId
    ? await prisma.subject.findMany({
        where: { classId: selectedClassId },
        orderBy: { name: "asc" },
        select: { id: true, name: true },
      })
    : [];

  const records = await (prisma as any).attendanceRecord.findMany({
    where: {
      ...(selectedClassId ? { classId: selectedClassId } : {}),
      ...(selectedSubjectId ? { subjectId: selectedSubjectId } : {}),
      ...(selectedDate ? { date: new Date(selectedDate) } : {}),
    },
    include: {
      classRoom: { select: { name: true } },
      studentProfile: { select: { fullName: true, admissionNumber: true } },
      subject: { select: { name: true } },
      term: { select: { name: true } },
      session: { select: { name: true } },
    },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    take: 400,
  });

  const exportHref = `/api/attendance/template?classId=${selectedClassId || classes[0]?.id || ""}&subjectId=${selectedSubjectId || subjects[0]?.id || ""}`;

  return (
    <RoleShell role={session.user.role} title="Attendance Oversight">
      <form method="GET" className="grid gap-2 rounded-xl border border-gray-200 p-4 text-sm dark:border-white/15 sm:grid-cols-4">
        <select name="classId" defaultValue={selectedClassId} className="rounded border border-gray-300 px-3 py-2">
          <option value="">All classes</option>
          {classes.map((row) => (
            <option key={row.id} value={row.id}>
              {row.name}
            </option>
          ))}
        </select>
        <select name="subjectId" defaultValue={selectedSubjectId} className="rounded border border-gray-300 px-3 py-2">
          <option value="">All subjects</option>
          {subjects.map((row) => (
            <option key={row.id} value={row.id}>
              {row.name}
            </option>
          ))}
        </select>
        <input name="date" type="date" defaultValue={selectedDate} className="rounded border border-gray-300 px-3 py-2" />
        <button className="rounded bg-navy px-3 py-2 font-semibold text-white">Apply Filter</button>
      </form>

      <div className="mt-4 flex items-center justify-between">
        <p className="text-sm text-muted-light dark:text-gray-300">Showing up to 400 recent records.</p>
        {selectedClassId && (
          <Link href={exportHref} className="rounded bg-navy px-3 py-2 text-xs font-semibold text-white">
            Download Class Template
          </Link>
        )}
      </div>

      <div className="mt-4 overflow-hidden rounded-xl border border-gray-200 dark:border-white/15">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-slate-800">
            <tr>
              <th className="px-3 py-2 text-left">Date</th>
              <th className="px-3 py-2 text-left">Class</th>
              <th className="px-3 py-2 text-left">Student</th>
              <th className="px-3 py-2 text-left">Subject</th>
              <th className="px-3 py-2 text-left">Status</th>
              <th className="px-3 py-2 text-left">Term/Session</th>
            </tr>
          </thead>
          <tbody>
            {records.map((row: any) => (
              <tr key={row.id} className="border-t border-gray-100 dark:border-white/10">
                <td className="px-3 py-2">{new Date(row.date).toLocaleDateString()}</td>
                <td className="px-3 py-2">{row.classRoom?.name ?? "-"}</td>
                <td className="px-3 py-2">
                  {row.studentProfile?.fullName} ({row.studentProfile?.admissionNumber})
                </td>
                <td className="px-3 py-2">{row.subject?.name ?? "Daily Roll Call"}</td>
                <td className="px-3 py-2">{row.status}</td>
                <td className="px-3 py-2">
                  {row.term?.name ?? "-"} / {row.session?.name ?? "-"}
                </td>
              </tr>
            ))}
            {records.length === 0 && (
              <tr>
                <td colSpan={6} className="px-3 py-4 text-sm text-muted-light dark:text-gray-300">
                  No attendance records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </RoleShell>
  );
}
