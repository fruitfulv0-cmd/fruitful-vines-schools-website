import Link from "next/link";
import RoleShell from "@/components/portal/RoleShell";
import FeeEvidenceUploader from "@/components/portal/FeeEvidenceUploader";
import { requireRole } from "@/lib/auth/rbac";
import { getFeeGateStatus } from "@/lib/portal/fees";
import { prisma } from "@/lib/prisma";

interface Props {
  searchParams: Promise<{
    sessionId?: string;
    termId?: string;
  }>;
}

export default async function StudentFeesPage({ searchParams }: Props) {
  const session = await requireRole("student");
  const filters = await searchParams;

  const student = await prisma.studentProfile.findUnique({
    where: { userId: session.user.id },
    include: { classRoom: true },
  });
  if (!student) {
    return (
      <RoleShell role="student" title="My Fees">
        <p className="text-sm text-muted-light dark:text-gray-300">Student profile not found. Contact admin.</p>
      </RoleShell>
    );
  }

  const sessions = await prisma.academicSession.findMany({
    orderBy: { startDate: "desc" },
    select: { id: true, name: true },
  });
  const selectedSessionId = filters.sessionId ?? sessions[0]?.id ?? "";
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
  const selectedTermId = filters.termId ?? terms[0]?.id ?? "";

  const [history, notifications, gateStatus] = await Promise.all([
    prisma.feeEvidence.findMany({
      where: {
        studentProfileId: student.id,
        ...(selectedSessionId ? { sessionId: selectedSessionId } : {}),
        ...(selectedTermId ? { termId: selectedTermId } : {}),
      },
      orderBy: { createdAt: "desc" },
      include: {
        term: { select: { name: true } },
        session: { select: { name: true } },
      },
      take: 40,
    }),
    prisma.notification.findMany({
      where: { recipientUserId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
    selectedSessionId && selectedTermId
      ? getFeeGateStatus({
          studentProfileId: student.id,
          sessionId: selectedSessionId,
          termId: selectedTermId,
        })
      : Promise.resolve("MISSING"),
  ]);

  return (
    <RoleShell role="student" title="My Fees">
      <form method="GET" className="grid gap-2 rounded-xl border border-gray-200 p-4 text-sm dark:border-white/15 sm:grid-cols-3">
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

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 p-4 dark:border-white/15">
          <p className="text-xs uppercase tracking-[0.18em] text-muted-light dark:text-gray-300">Student</p>
          <p className="mt-2 font-semibold text-navy dark:text-white">{student.fullName}</p>
          <p className="text-xs text-muted-light dark:text-gray-300">{student.classRoom?.name ?? "No class assigned"}</p>
        </div>
        <div className="rounded-xl border border-gray-200 p-4 dark:border-white/15">
          <p className="text-xs uppercase tracking-[0.18em] text-muted-light dark:text-gray-300">Fee Gate</p>
          <p className="mt-2 font-semibold text-navy dark:text-white">{gateStatus}</p>
          <p className="text-xs text-muted-light dark:text-gray-300">Subject registration uses this status.</p>
        </div>
        <div className="rounded-xl border border-gray-200 p-4 dark:border-white/15">
          <p className="text-xs uppercase tracking-[0.18em] text-muted-light dark:text-gray-300">Next Action</p>
          <Link href="/portal/student/subjects" className="mt-2 inline-block text-sm font-semibold text-primary hover:underline">
            Open Subject Registration
          </Link>
        </div>
      </div>

      <div className="mt-6">
        <FeeEvidenceUploader
          students={[{ id: student.id, label: student.fullName }]}
          sessions={sessions}
          terms={allTerms}
          defaultStudentId={student.id}
          defaultSessionId={selectedSessionId}
          defaultTermId={selectedTermId}
        />
      </div>

      <div className="mt-6 rounded-xl border border-gray-200 p-4 dark:border-white/15">
        <h2 className="font-semibold text-navy dark:text-white">Fee Evidence History</h2>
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
          {history.length === 0 && (
            <p className="text-sm text-muted-light dark:text-gray-300">No fee evidence uploaded for this filter.</p>
          )}
        </ul>
      </div>

      <div className="mt-6 rounded-xl border border-gray-200 p-4 dark:border-white/15">
        <h2 className="font-semibold text-navy dark:text-white">Recent Notifications</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {notifications.map((note) => (
            <li key={note.id} className="rounded border border-gray-200 px-3 py-2 dark:border-white/10">
              <p className="font-medium text-navy dark:text-white">{note.title}</p>
              <p className="text-xs text-gray-500">{note.body}</p>
            </li>
          ))}
          {notifications.length === 0 && (
            <p className="text-sm text-muted-light dark:text-gray-300">No notifications yet.</p>
          )}
        </ul>
      </div>
    </RoleShell>
  );
}
