import RoleShell from "@/components/portal/RoleShell";
import { requireRole } from "@/lib/auth/rbac";
import { prisma } from "@/lib/prisma";

interface Props {
  searchParams: Promise<{
    studentId?: string;
  }>;
}

export default async function ParentAttendancePage({ searchParams }: Props) {
  const session = await requireRole("parent");
  const filters = await searchParams;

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

  if (!parent || parent.children.length === 0) {
    return (
      <RoleShell role="parent" title="Children Attendance">
        <p className="text-sm text-muted-light dark:text-gray-300">No linked students found. Contact admin.</p>
      </RoleShell>
    );
  }

  const students = parent.children.map((row) => row.studentProfile);
  const selectedStudentId = filters.studentId ?? students[0]?.id ?? "";
  const selectedStudent = students.find((row) => row.id === selectedStudentId) ?? students[0];

  const records = selectedStudent
    ? await (prisma as any).attendanceRecord.findMany({
        where: { studentProfileId: selectedStudent.id },
        include: { subject: { select: { name: true } } },
        orderBy: { date: "desc" },
        take: 60,
      })
    : [];

  return (
    <RoleShell role="parent" title="Children Attendance">
      <form method="GET" className="grid gap-2 rounded-xl border border-gray-200 p-4 text-sm dark:border-white/15 sm:grid-cols-2">
        <select name="studentId" defaultValue={selectedStudent?.id} className="rounded border border-gray-300 px-3 py-2" required>
          {students.map((student) => (
            <option key={student.id} value={student.id}>
              {student.fullName} ({student.classRoom?.name ?? "No class"})
            </option>
          ))}
        </select>
        <button className="rounded bg-navy px-3 py-2 font-semibold text-white">Apply Filter</button>
      </form>

      <div className="mt-6 overflow-hidden rounded-xl border border-gray-200 dark:border-white/15">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-slate-800">
            <tr>
              <th className="px-3 py-2 text-left">Date</th>
              <th className="px-3 py-2 text-left">Subject</th>
              <th className="px-3 py-2 text-left">Status</th>
            </tr>
          </thead>
          <tbody>
            {records.map((record: any) => (
              <tr key={record.id} className="border-t border-gray-100 dark:border-white/10">
                <td className="px-3 py-2">{new Date(record.date).toLocaleDateString()}</td>
                <td className="px-3 py-2">{record.subject?.name ?? "Daily Roll Call"}</td>
                <td className="px-3 py-2">{record.status}</td>
              </tr>
            ))}
            {records.length === 0 && (
              <tr>
                <td colSpan={3} className="px-3 py-4 text-sm text-muted-light dark:text-gray-300">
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
