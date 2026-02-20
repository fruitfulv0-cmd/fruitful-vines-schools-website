import Link from "next/link";
import RoleShell from "@/components/portal/RoleShell";
import ResultTable from "@/components/portal/ResultTable";
import { requireRole } from "@/lib/auth/rbac";
import { getActiveAcademicContext, getResultsForStudent } from "@/lib/portal/results";
import { prisma } from "@/lib/prisma";

interface Props {
  searchParams: Promise<{
    studentId?: string;
    sessionId?: string;
    termId?: string;
  }>;
}

export default async function ParentResultsPage({ searchParams }: Props) {
  const session = await requireRole("parent");
  const filters = await searchParams;

  const parentProfile = await prisma.parentProfile.findUnique({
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

  if (!parentProfile || parentProfile.children.length === 0) {
    return (
      <RoleShell role="parent" title="Children Results">
        <p className="text-sm text-muted-light dark:text-gray-300">
          No linked student accounts found. Contact an administrator.
        </p>
      </RoleShell>
    );
  }

  const linkedStudents = parentProfile.children.map((row) => row.studentProfile);
  const selectedStudentId = filters.studentId ?? linkedStudents[0]?.id;
  const selectedStudent = linkedStudents.find((student) => student.id === selectedStudentId) ?? linkedStudents[0];

  const [{ session: activeSession, term: activeTerm }, sessions] = await Promise.all([
    getActiveAcademicContext(),
    prisma.academicSession.findMany({ orderBy: { startDate: "desc" } }),
  ]);
  const selectedSessionId = filters.sessionId ?? activeSession?.id ?? sessions[0]?.id;
  const terms = selectedSessionId
    ? await prisma.term.findMany({
      where: { sessionId: selectedSessionId },
      orderBy: { startDate: "asc" },
    })
    : [];
  const selectedTermId = filters.termId ?? (activeTerm?.sessionId === selectedSessionId ? activeTerm.id : terms[0]?.id);

  const { rows, summary } =
    selectedStudent && selectedSessionId && selectedTermId
      ? await getResultsForStudent({
        studentProfileId: selectedStudent.id,
        sessionId: selectedSessionId,
        termId: selectedTermId,
      })
      : { rows: [], summary: { total: 0, average: 0 } };

  return (
    <RoleShell role="parent" title="Children Results">
      <form method="GET" className="grid gap-3 rounded-xl border border-gray-200 p-4 dark:border-white/15 sm:grid-cols-4">
        <select name="studentId" defaultValue={selectedStudent?.id} className="rounded border border-gray-300 px-3 py-2 text-sm" required>
          {linkedStudents.map((student) => (
            <option key={student.id} value={student.id}>
              {student.fullName} ({student.classRoom?.name ?? "No class"})
            </option>
          ))}
        </select>
        <select name="sessionId" defaultValue={selectedSessionId} className="rounded border border-gray-300 px-3 py-2 text-sm" required>
          <option value="">Select session</option>
          {sessions.map((sessionRow) => (
            <option key={sessionRow.id} value={sessionRow.id}>
              {sessionRow.name}
            </option>
          ))}
        </select>
        <select name="termId" defaultValue={selectedTermId} className="rounded border border-gray-300 px-3 py-2 text-sm" required>
          <option value="">Select term</option>
          {terms.map((term) => (
            <option key={term.id} value={term.id}>
              {term.name}
            </option>
          ))}
        </select>
        <button className="brand-btn-primary w-fit">Apply Filter</button>
      </form>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 p-4 dark:border-white/15">
          <p className="text-xs uppercase tracking-[0.18em] text-muted-light dark:text-gray-300">Student</p>
          <p className="mt-2 font-semibold text-navy dark:text-white">{selectedStudent?.fullName ?? "N/A"}</p>
        </div>
        <div className="rounded-xl border border-gray-200 p-4 dark:border-white/15">
          <p className="text-xs uppercase tracking-[0.18em] text-muted-light dark:text-gray-300">Total</p>
          <p className="mt-2 text-2xl font-bold text-navy dark:text-white">{summary.total.toFixed(2)}</p>
        </div>
        <div className="rounded-xl border border-gray-200 p-4 dark:border-white/15">
          <p className="text-xs uppercase tracking-[0.18em] text-muted-light dark:text-gray-300">Average</p>
          <p className="mt-2 text-2xl font-bold text-navy dark:text-white">{summary.average.toFixed(2)}</p>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between gap-3">
        <h2 className="font-display text-lg font-semibold text-navy dark:text-white">Per-Subject Scores</h2>
        {selectedStudent && selectedSessionId && selectedTermId && rows.length > 0 && (
          <Link
            href={`/api/results/pdf?studentId=${selectedStudent.id}&sessionId=${selectedSessionId}&termId=${selectedTermId}`}
            className="rounded bg-navy px-3 py-2 text-sm font-semibold text-white"
          >
            Download PDF
          </Link>
        )}
      </div>

      {rows.length === 0 ? (
        <p className="mt-4 text-sm text-muted-light dark:text-gray-300">No results found for the selected filter.</p>
      ) : (
        <div className="mt-4">
          <ResultTable
            rows={rows.map((row) => ({
              id: row.id,
              subjectName: row.subject.name,
              firstTest: row.firstTest !== null ? Number(row.firstTest) : null,
              midTermTest: row.midTermTest !== null ? Number(row.midTermTest) : null,
              project: row.project !== null ? Number(row.project) : null,
              examScore: row.examScore !== null ? Number(row.examScore) : null,
              score: row.totalScore,
              grade: row.grade,
              remark: row.remark,
            }))}
          />
        </div>
      )}
    </RoleShell>
  );
}
