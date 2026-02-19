import Link from "next/link";
import RoleShell from "@/components/portal/RoleShell";
import ResultTable from "@/components/portal/ResultTable";
import { requireRole } from "@/lib/auth/rbac";
import { getResultsForStudent } from "@/lib/portal/results";
import { prisma } from "@/lib/prisma";

interface Props {
  searchParams: Promise<{
    sessionId?: string;
    termId?: string;
  }>;
}

export default async function StudentResultsPage({ searchParams }: Props) {
  const session = await requireRole("student");
  const filters = await searchParams;

  const studentProfile = await prisma.studentProfile.findUnique({
    where: { userId: session.user.id },
    include: { classRoom: true },
  });

  if (!studentProfile) {
    return (
      <RoleShell role="student" title="My Results">
        <p className="text-sm text-muted-light dark:text-gray-300">
          Your student profile is not configured yet. Contact an administrator.
        </p>
      </RoleShell>
    );
  }

  const sessions = await prisma.academicSession.findMany({ orderBy: { startDate: "desc" } });
  const selectedSessionId = filters.sessionId ?? sessions[0]?.id;

  const terms = selectedSessionId
    ? await prisma.term.findMany({
      where: { sessionId: selectedSessionId },
      orderBy: { startDate: "asc" },
    })
    : [];
  const selectedTermId = filters.termId ?? terms[0]?.id;

  const { rows, summary } =
    selectedSessionId && selectedTermId
      ? await getResultsForStudent({
        studentProfileId: studentProfile.id,
        sessionId: selectedSessionId,
        termId: selectedTermId,
      })
      : { rows: [], summary: { total: 0, average: 0 } };

  return (
    <RoleShell role="student" title="My Results">
      <form method="GET" className="grid gap-3 rounded-xl border border-gray-200 p-4 dark:border-white/15 sm:grid-cols-3">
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
          <p className="mt-2 font-semibold text-navy dark:text-white">{studentProfile.fullName}</p>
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
        {selectedSessionId && selectedTermId && rows.length > 0 && (
          <Link
            href={`/api/results/pdf?studentId=${studentProfile.id}&sessionId=${selectedSessionId}&termId=${selectedTermId}`}
            className="rounded bg-navy px-3 py-2 text-sm font-semibold text-white"
          >
            Download PDF
          </Link>
        )}
      </div>

      {rows.length === 0 ? (
        <p className="mt-4 text-sm text-muted-light dark:text-gray-300">No results found for the selected session and term.</p>
      ) : (
        <div className="mt-4">
          <ResultTable
            rows={rows.map((row) => ({
              id: row.id,
              subjectName: row.subject.name,
              score: Number(row.score),
            }))}
          />
        </div>
      )}
    </RoleShell>
  );
}
