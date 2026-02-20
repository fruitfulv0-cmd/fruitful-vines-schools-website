import RoleShell from "@/components/portal/RoleShell";
import FeeEvidenceUploader from "@/components/portal/FeeEvidenceUploader";
import { requireRole } from "@/lib/auth/rbac";
import { getActiveAcademicContext } from "@/lib/portal/results";
import { getFeeGateStatus } from "@/lib/portal/fees";
import { prisma } from "@/lib/prisma";

interface Props {
  searchParams: Promise<{
    studentId?: string;
    sessionId?: string;
    termId?: string;
  }>;
}

export default async function ParentFeesPage({ searchParams }: Props) {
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
      <RoleShell role="parent" title="Children Fees">
        <p className="text-sm text-muted-light dark:text-gray-300">
          No linked students found. Contact admin to link parent account.
        </p>
      </RoleShell>
    );
  }

  const students = parent.children.map((row) => row.studentProfile);
  const selectedStudentId = filters.studentId ?? students[0]?.id ?? "";
  const selectedStudent = students.find((row) => row.id === selectedStudentId) ?? students[0];

  const [{ session: activeSession, term: activeTerm }, sessions] = await Promise.all([
    getActiveAcademicContext(),
    prisma.academicSession.findMany({
      orderBy: { startDate: "desc" },
      select: { id: true, name: true },
    }),
  ]);
  const selectedSessionId = filters.sessionId ?? activeSession?.id ?? sessions[0]?.id ?? "";
  const [terms, allTerms] = await Promise.all([
    selectedSessionId
    ? await prisma.term.findMany({
        where: { sessionId: selectedSessionId },
        orderBy: { startDate: "asc" },
        select: { id: true, name: true, sessionId: true },
      })
    : Promise.resolve([]),
    prisma.term.findMany({
      orderBy: [{ sessionId: "desc" }, { startDate: "asc" }],
      select: { id: true, name: true, sessionId: true },
    }),
  ]);
  const selectedTermId = filters.termId ?? (activeTerm?.sessionId === selectedSessionId ? activeTerm.id : terms[0]?.id ?? "");

  const [history, gateStatus] = await Promise.all([
    selectedStudent
      ? prisma.feeEvidence.findMany({
          where: {
            studentProfileId: selectedStudent.id,
            ...(selectedSessionId ? { sessionId: selectedSessionId } : {}),
            ...(selectedTermId ? { termId: selectedTermId } : {}),
          },
          orderBy: { createdAt: "desc" },
          include: {
            term: { select: { name: true } },
            session: { select: { name: true } },
          },
          take: 40,
        })
      : Promise.resolve([]),
    selectedStudent && selectedSessionId && selectedTermId
      ? getFeeGateStatus({
          studentProfileId: selectedStudent.id,
          sessionId: selectedSessionId,
          termId: selectedTermId,
        })
      : Promise.resolve("MISSING"),
  ]);

  return (
    <RoleShell role="parent" title="Children Fees">
      <form method="GET" className="grid gap-2 rounded-xl border border-gray-200 p-4 text-sm dark:border-white/15 sm:grid-cols-4">
        <select name="studentId" defaultValue={selectedStudent?.id} className="rounded border border-gray-300 px-3 py-2" required>
          {students.map((student) => (
            <option key={student.id} value={student.id}>
              {student.fullName} ({student.classRoom?.name ?? "No class"})
            </option>
          ))}
        </select>
        <select name="sessionId" defaultValue={selectedSessionId} className="rounded border border-gray-300 px-3 py-2" required>
          <option value="">Select session</option>
          {sessions.map((row) => (
            <option key={row.id} value={row.id}>
              {row.name}
            </option>
          ))}
        </select>
        <select name="termId" defaultValue={selectedTermId} className="rounded border border-gray-300 px-3 py-2" required>
          <option value="">Select term</option>
          {terms.map((row) => (
            <option key={row.id} value={row.id}>
              {row.name}
            </option>
          ))}
        </select>
        <button className="rounded bg-navy px-3 py-2 font-semibold text-white">Apply Filter</button>
      </form>

      <div className="mt-4 rounded-xl border border-gray-200 p-4 dark:border-white/15">
        <p className="text-xs uppercase tracking-[0.18em] text-muted-light dark:text-gray-300">Fee Gate</p>
        <p className="mt-1 font-semibold text-navy dark:text-white">{selectedStudent?.fullName}: {gateStatus}</p>
      </div>

      <div className="mt-6">
        <FeeEvidenceUploader
          students={students.map((student) => ({
            id: student.id,
            label: `${student.fullName} (${student.classRoom?.name ?? "No class"})`,
          }))}
          sessions={sessions}
          terms={allTerms}
          defaultStudentId={selectedStudent?.id}
          defaultSessionId={selectedSessionId}
          defaultTermId={selectedTermId}
        />
      </div>

      <div className="mt-6 rounded-xl border border-gray-200 p-4 dark:border-white/15">
        <h2 className="font-semibold text-navy dark:text-white">Evidence History</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {history.map((row) => (
            <li key={row.id} className="rounded border border-gray-200 px-3 py-2 dark:border-white/10">
              <p className="font-medium text-navy dark:text-white">
                {row.reference} · {row.category} · {row.status}
              </p>
              <p className="text-xs text-gray-500">
                {row.session.name} / {row.term.name} · {new Date(row.createdAt).toLocaleString()} · {row.fileName}
              </p>
              {row.mimeType.startsWith("image/") && (
                <img
                  src={`/api/fees/evidence/${row.id}/view`}
                  alt={row.fileName}
                  className="mt-2 h-24 w-24 rounded border border-gray-200 object-cover dark:border-white/10"
                />
              )}
              <a
                href={`/api/fees/evidence/${row.id}/view`}
                className="mt-1 inline-block text-xs font-semibold text-primary hover:underline"
                target="_blank"
                rel="noreferrer"
              >
                View Evidence
              </a>
            </li>
          ))}
          {history.length === 0 && <p className="text-sm text-muted-light dark:text-gray-300">No fee evidence found.</p>}
        </ul>
      </div>
    </RoleShell>
  );
}
