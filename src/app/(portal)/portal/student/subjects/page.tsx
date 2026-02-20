import { revalidatePath } from "next/cache";
import RoleShell from "@/components/portal/RoleShell";
import { requireRole } from "@/lib/auth/rbac";
import { canRegisterSubjects, getFeeGateStatus, isRegistrationWindowOpen } from "@/lib/portal/fees";
import { logAudit } from "@/lib/portal/audit";
import { getActiveAcademicContext } from "@/lib/portal/results";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const registerSchema = z.object({
  subjectId: z.string().uuid(),
  termId: z.string().uuid(),
  sessionId: z.string().uuid(),
});

const dropSchema = registerSchema;

async function registerSubjectAction(formData: FormData) {
  "use server";
  const session = await requireRole("student");
  const parsed = registerSchema.safeParse({
    subjectId: formData.get("subjectId"),
    termId: formData.get("termId"),
    sessionId: formData.get("sessionId"),
  });
  if (!parsed.success) return;

  const student = await prisma.studentProfile.findUnique({
    where: { userId: session.user.id },
    select: { id: true, classId: true },
  });
  if (!student?.classId) return;

  const [subject, term] = await Promise.all([
    prisma.subject.findUnique({
      where: { id: parsed.data.subjectId },
      select: { id: true, classId: true, name: true },
    }),
    prisma.term.findUnique({
      where: { id: parsed.data.termId },
      select: { id: true, sessionId: true, registrationOpenAt: true, registrationCloseAt: true },
    }),
  ]);

  if (!subject || subject.classId !== student.classId) return;
  if (!term || term.sessionId !== parsed.data.sessionId) return;
  if (!isRegistrationWindowOpen(term)) return;

  const approved = await canRegisterSubjects({
    studentProfileId: student.id,
    termId: parsed.data.termId,
    sessionId: parsed.data.sessionId,
  });
  if (!approved) return;

  await prisma.subjectRegistration.upsert({
    where: {
      studentProfileId_subjectId_termId_sessionId: {
        studentProfileId: student.id,
        subjectId: parsed.data.subjectId,
        termId: parsed.data.termId,
        sessionId: parsed.data.sessionId,
      },
    },
    update: { status: "REGISTERED" },
    create: {
      studentProfileId: student.id,
      subjectId: parsed.data.subjectId,
      classId: student.classId,
      termId: parsed.data.termId,
      sessionId: parsed.data.sessionId,
      status: "REGISTERED",
    },
  });

  await logAudit({
    actorUserId: session.user.id,
    action: "REGISTER_SUBJECT",
    metadataJson: {
      studentProfileId: student.id,
      subjectId: parsed.data.subjectId,
      termId: parsed.data.termId,
      sessionId: parsed.data.sessionId,
    },
  });

  revalidatePath("/portal/student/subjects");
}

async function dropSubjectAction(formData: FormData) {
  "use server";
  const session = await requireRole("student");
  const parsed = dropSchema.safeParse({
    subjectId: formData.get("subjectId"),
    termId: formData.get("termId"),
    sessionId: formData.get("sessionId"),
  });
  if (!parsed.success) return;

  const student = await prisma.studentProfile.findUnique({
    where: { userId: session.user.id },
    select: { id: true },
  });
  if (!student) return;

  await prisma.subjectRegistration.updateMany({
    where: {
      studentProfileId: student.id,
      subjectId: parsed.data.subjectId,
      termId: parsed.data.termId,
      sessionId: parsed.data.sessionId,
      status: "REGISTERED",
    },
    data: { status: "DROPPED" },
  });

  await logAudit({
    actorUserId: session.user.id,
    action: "DROP_SUBJECT",
    metadataJson: {
      studentProfileId: student.id,
      subjectId: parsed.data.subjectId,
      termId: parsed.data.termId,
      sessionId: parsed.data.sessionId,
    },
  });

  revalidatePath("/portal/student/subjects");
}

interface Props {
  searchParams: Promise<{
    sessionId?: string;
    termId?: string;
  }>;
}

export default async function StudentSubjectsPage({ searchParams }: Props) {
  const session = await requireRole("student");
  const filters = await searchParams;

  const student = await prisma.studentProfile.findUnique({
    where: { userId: session.user.id },
    include: { classRoom: true },
  });
  if (!student?.classId) {
    return (
      <RoleShell role="student" title="Subject Registration">
        <p className="text-sm text-muted-light dark:text-gray-300">No class assignment found. Contact admin.</p>
      </RoleShell>
    );
  }

  const [{ session: activeSession, term: activeTerm }, sessions] = await Promise.all([
    getActiveAcademicContext(),
    prisma.academicSession.findMany({
      orderBy: { startDate: "desc" },
      select: { id: true, name: true },
    }),
  ]);
  const selectedSessionId = filters.sessionId ?? activeSession?.id ?? sessions[0]?.id ?? "";
  const terms = selectedSessionId
    ? await prisma.term.findMany({
        where: { sessionId: selectedSessionId },
        orderBy: { startDate: "asc" },
      })
    : [];
  const selectedTermId = filters.termId ?? (activeTerm?.sessionId === selectedSessionId ? activeTerm.id : terms[0]?.id ?? "");
  const selectedTerm = terms.find((row) => row.id === selectedTermId) ?? null;

  const [subjects, registrations, gateStatus] = await Promise.all([
    prisma.subject.findMany({
      where: { classId: student.classId },
      orderBy: { name: "asc" },
    }),
    selectedSessionId && selectedTermId
      ? prisma.subjectRegistration.findMany({
          where: {
            studentProfileId: student.id,
            sessionId: selectedSessionId,
            termId: selectedTermId,
            status: "REGISTERED",
          },
          include: { subject: { select: { id: true, name: true } } },
          orderBy: { subject: { name: "asc" } },
        })
      : Promise.resolve([]),
    selectedSessionId && selectedTermId
      ? getFeeGateStatus({
          studentProfileId: student.id,
          sessionId: selectedSessionId,
          termId: selectedTermId,
        })
      : Promise.resolve("MISSING"),
  ]);

  const registrationOpen = selectedTerm ? isRegistrationWindowOpen(selectedTerm) : false;
  const allowed = gateStatus === "APPROVED" && registrationOpen;
  const registeredIds = new Set(registrations.map((row) => row.subjectId));

  return (
    <RoleShell role="student" title="Subject Registration">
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

      <div className="mt-4 rounded-xl border border-gray-200 p-4 dark:border-white/15">
        <p className="text-xs uppercase tracking-[0.18em] text-muted-light dark:text-gray-300">Registration Gate</p>
        <p className="mt-2 font-semibold text-navy dark:text-white">
          Fee: {gateStatus} · Window: {registrationOpen ? "OPEN" : "CLOSED"}
        </p>
        {!allowed && (
          <p className="mt-1 text-sm text-rose-600 dark:text-rose-300">
            Registration blocked. Upload and get fee evidence approved, and ensure the registration window is open.
          </p>
        )}
      </div>

      <div className="mt-6 rounded-xl border border-gray-200 p-4 dark:border-white/15">
        <h2 className="font-semibold text-navy dark:text-white">Available Subjects ({student.classRoom?.name ?? "Class"})</h2>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {subjects.map((subject) => (
            <form key={subject.id} action={registerSubjectAction} className="rounded border border-gray-200 px-3 py-2 dark:border-white/10">
              <input type="hidden" name="subjectId" value={subject.id} />
              <input type="hidden" name="sessionId" value={selectedSessionId} />
              <input type="hidden" name="termId" value={selectedTermId} />
              <p className="font-medium text-navy dark:text-white">{subject.name}</p>
              <button
                className="mt-2 rounded bg-navy px-3 py-1 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
                disabled={!allowed || registeredIds.has(subject.id)}
              >
                {registeredIds.has(subject.id) ? "Registered" : "Register Subject"}
              </button>
            </form>
          ))}
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-gray-200 p-4 dark:border-white/15">
        <h2 className="font-semibold text-navy dark:text-white">Registered Subjects</h2>
        <ul className="mt-2 space-y-1 text-sm">
          {registrations.map((row) => (
            <li key={row.id} className="flex items-center justify-between rounded border border-gray-200 px-3 py-2 dark:border-white/10">
              <span>{row.subject.name}</span>
              <form action={dropSubjectAction}>
                <input type="hidden" name="subjectId" value={row.subjectId} />
                <input type="hidden" name="sessionId" value={selectedSessionId} />
                <input type="hidden" name="termId" value={selectedTermId} />
                <button className="rounded border border-rose-400 px-2 py-1 text-xs font-semibold text-rose-700 dark:text-rose-300">
                  Drop
                </button>
              </form>
            </li>
          ))}
          {registrations.length === 0 && (
            <p className="text-sm text-muted-light dark:text-gray-300">No subjects registered for this term.</p>
          )}
        </ul>
      </div>
    </RoleShell>
  );
}
