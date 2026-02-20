import RoleShell from "@/components/portal/RoleShell";
import { requireRole } from "@/lib/auth/rbac";
import { getHodDepartmentScope } from "@/lib/portal/departments";
import { logAudit } from "@/lib/portal/audit";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const assignmentSchema = z.object({
  teacherProfileId: z.string().uuid(),
  classId: z.string().uuid(),
  subjectId: z.string().uuid(),
});

async function assignTeacherAction(formData: FormData) {
  "use server";
  const session = await requireRole("hod");
  const parsed = assignmentSchema.safeParse({
    teacherProfileId: formData.get("teacherProfileId"),
    classId: formData.get("classId"),
    subjectId: formData.get("subjectId"),
  });
  if (!parsed.success) return;

  const { classIds, department } = await getHodDepartmentScope(session.user.id);
  if (!department || !classIds.includes(parsed.data.classId)) return;

  const subject = await prisma.subject.findUnique({
    where: { id: parsed.data.subjectId },
    select: { classId: true },
  });
  if (!subject || subject.classId !== parsed.data.classId) return;

  const row = await prisma.teacherClassAssignment.upsert({
    where: {
      teacherProfileId_classId_subjectId: {
        teacherProfileId: parsed.data.teacherProfileId,
        classId: parsed.data.classId,
        subjectId: parsed.data.subjectId,
      },
    },
    update: {},
    create: {
      teacherProfileId: parsed.data.teacherProfileId,
      classId: parsed.data.classId,
      subjectId: parsed.data.subjectId,
    },
  });

  await logAudit({
    actorUserId: session.user.id,
    action: "HOD_ASSIGN_TEACHER_CLASS",
    metadataJson: { id: row.id, departmentId: department.id },
  });
  revalidatePath("/portal/hod/academics");
}

export default async function HodAcademicsPage() {
  const session = await requireRole("hod");
  const { department, classIds } = await getHodDepartmentScope(session.user.id);

  const [sessions, classes, subjects, publishedBatches, teachers, assignments, attendanceRecent] = await Promise.all([
    prisma.academicSession.findMany({ orderBy: { startDate: "desc" }, take: 5 }),
    classIds.length > 0
      ? prisma.classroom.findMany({
          where: { id: { in: classIds } },
          orderBy: { name: "asc" },
        })
      : Promise.resolve([]),
    classIds.length > 0
      ? prisma.subject.findMany({
          where: { classId: { in: classIds } },
          orderBy: { name: "asc" },
        })
      : Promise.resolve([]),
    classIds.length > 0
      ? prisma.resultBatchUpload.count({
          where: { classId: { in: classIds }, status: "PUBLISHED" },
        })
      : Promise.resolve(0),
    prisma.teacherProfile.findMany({ orderBy: { fullName: "asc" } }),
    classIds.length > 0
      ? prisma.teacherClassAssignment.findMany({
          where: { classId: { in: classIds } },
          include: {
            teacherProfile: { select: { fullName: true } },
            classRoom: { select: { name: true } },
            subject: { select: { name: true } },
          },
          orderBy: { id: "desc" },
        })
      : Promise.resolve([]),
    classIds.length > 0
      ? (prisma as any).attendanceRecord.findMany({
          where: {
            classId: { in: classIds },
          },
          include: {
            classRoom: { select: { name: true } },
            subject: { select: { name: true } },
            studentProfile: { select: { fullName: true } },
          },
          orderBy: { date: "desc" },
          take: 40,
        })
      : Promise.resolve([]),
  ]);

  return (
    <RoleShell role="hod" title="Academic Oversight">
      <div className="rounded-xl border border-gray-200 p-4 dark:border-white/15">
        <p className="text-sm text-muted-light dark:text-gray-300">Department scope</p>
        <p className="mt-1 font-semibold text-navy dark:text-white">
          {department ? department.name : "Not assigned"}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 p-4 dark:border-white/15">
          <p className="text-xs uppercase tracking-[0.18em] text-muted-light dark:text-gray-300">Sessions</p>
          <p className="mt-2 text-3xl font-bold text-navy dark:text-white">{sessions.length}</p>
        </div>
        <div className="rounded-xl border border-gray-200 p-4 dark:border-white/15">
          <p className="text-xs uppercase tracking-[0.18em] text-muted-light dark:text-gray-300">Classes</p>
          <p className="mt-2 text-3xl font-bold text-navy dark:text-white">{classes.length}</p>
        </div>
        <div className="rounded-xl border border-gray-200 p-4 dark:border-white/15">
          <p className="text-xs uppercase tracking-[0.18em] text-muted-light dark:text-gray-300">Subjects</p>
          <p className="mt-2 text-3xl font-bold text-navy dark:text-white">{subjects.length}</p>
        </div>
        <div className="rounded-xl border border-gray-200 p-4 dark:border-white/15">
          <p className="text-xs uppercase tracking-[0.18em] text-muted-light dark:text-gray-300">Published Batches</p>
          <p className="mt-2 text-3xl font-bold text-navy dark:text-white">{publishedBatches}</p>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-gray-200 p-4 dark:border-white/15">
        <h2 className="font-semibold text-navy dark:text-white">Department Classes</h2>
        <ul className="mt-3 space-y-1 text-sm text-navy dark:text-white">
          {classes.map((classroom) => (
            <li key={classroom.id}>
              {classroom.name}
            </li>
          ))}
          {classes.length === 0 && <li className="text-muted-light dark:text-gray-300">No classes in scope.</li>}
        </ul>
      </div>

      <form action={assignTeacherAction} className="mt-6 rounded-xl border border-gray-200 p-4 dark:border-white/15">
        <h2 className="font-semibold text-navy dark:text-white">Assign Teacher to Department Subject</h2>
        <div className="mt-3 grid gap-2 sm:grid-cols-4">
          <select name="teacherProfileId" className="rounded border border-gray-300 px-3 py-2 text-sm" required>
            <option value="">Select teacher</option>
            {teachers.map((teacher) => (
              <option key={teacher.id} value={teacher.id}>
                {teacher.fullName}
              </option>
            ))}
          </select>
          <select name="classId" className="rounded border border-gray-300 px-3 py-2 text-sm" required>
            <option value="">Select class</option>
            {classes.map((classroom) => (
              <option key={classroom.id} value={classroom.id}>
                {classroom.name}
              </option>
            ))}
          </select>
          <select name="subjectId" className="rounded border border-gray-300 px-3 py-2 text-sm" required>
            <option value="">Select subject</option>
            {subjects.map((subject) => (
              <option key={subject.id} value={subject.id}>
                {subject.name}
              </option>
            ))}
          </select>
          <button className="rounded bg-navy px-3 py-2 text-sm font-semibold text-white">Assign</button>
        </div>
      </form>

      <div className="mt-6 rounded-xl border border-gray-200 p-4 dark:border-white/15">
        <h2 className="font-semibold text-navy dark:text-white">Current Department Teacher Assignments</h2>
        <ul className="mt-3 space-y-1 text-sm text-navy dark:text-white">
          {assignments.map((row) => (
            <li key={row.id}>
              {row.teacherProfile.fullName} → {row.classRoom.name} · {row.subject?.name ?? "All subjects"}
            </li>
          ))}
          {assignments.length === 0 && <li className="text-muted-light dark:text-gray-300">No assignments yet.</li>}
        </ul>
      </div>

      <div className="mt-6 rounded-xl border border-gray-200 p-4 dark:border-white/15">
        <h2 className="font-semibold text-navy dark:text-white">Recent Sessions</h2>
        <ul className="mt-3 space-y-1 text-sm text-navy dark:text-white">
          {sessions.map((session) => (
            <li key={session.id}>
              {session.name}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6 rounded-xl border border-gray-200 p-4 dark:border-white/15">
        <h2 className="font-semibold text-navy dark:text-white">Department Attendance (Recent)</h2>
        <ul className="mt-3 space-y-1 text-sm text-navy dark:text-white">
          {attendanceRecent.map((row: any) => (
            <li key={row.id}>
              {new Date(row.date).toLocaleDateString()} · {row.classRoom?.name ?? "-"} · {row.studentProfile?.fullName ?? "-"} ·{" "}
              {row.subject?.name ?? "Daily Roll Call"} · {row.status}
            </li>
          ))}
          {attendanceRecent.length === 0 && <li className="text-muted-light dark:text-gray-300">No attendance records yet.</li>}
        </ul>
      </div>
    </RoleShell>
  );
}
