import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import RoleShell from "@/components/portal/RoleShell";
import { requireAuth } from "@/lib/auth/rbac";
import {
  sessionSchema,
  termSchema,
  classSchema,
  subjectSchema,
  teacherClassAssignmentSchema,
} from "@/lib/validation/schemas";
import { logAudit } from "@/lib/portal/audit";

async function createSessionAction(formData: FormData) {
  "use server";
  const session = await requireAuth(["admin", "super_admin"]);
  const parsed = sessionSchema.safeParse({
    name: formData.get("name"),
    startDate: formData.get("startDate"),
    endDate: formData.get("endDate"),
  });
  if (!parsed.success) return;

  const row = await prisma.academicSession.create({
    data: {
      name: parsed.data.name,
      startDate: new Date(parsed.data.startDate),
      endDate: new Date(parsed.data.endDate),
    },
  });

  await logAudit({ actorUserId: session.user.id, action: "CREATE_SESSION", metadataJson: { id: row.id } });
  revalidatePath("/portal/admin/academics");
}

async function createTermAction(formData: FormData) {
  "use server";
  const session = await requireAuth(["admin", "super_admin"]);
  const parsed = termSchema.safeParse({
    name: formData.get("name"),
    sessionId: formData.get("sessionId"),
    startDate: formData.get("startDate"),
    endDate: formData.get("endDate"),
    registrationOpenAt: formData.get("registrationOpenAt"),
    registrationCloseAt: formData.get("registrationCloseAt"),
  });
  if (!parsed.success) return;

  const row = await prisma.term.create({
    data: {
      name: parsed.data.name,
      sessionId: parsed.data.sessionId,
      startDate: new Date(parsed.data.startDate),
      endDate: new Date(parsed.data.endDate),
      registrationOpenAt: parsed.data.registrationOpenAt ? new Date(parsed.data.registrationOpenAt) : null,
      registrationCloseAt: parsed.data.registrationCloseAt ? new Date(parsed.data.registrationCloseAt) : null,
    },
  });

  await logAudit({ actorUserId: session.user.id, action: "CREATE_TERM", metadataJson: { id: row.id } });
  revalidatePath("/portal/admin/academics");
}

async function createClassAction(formData: FormData) {
  "use server";
  const session = await requireAuth(["admin", "super_admin"]);
  const parsed = classSchema.safeParse({
    name: formData.get("name"),
    level: formData.get("level"),
    departmentId: formData.get("departmentId") || undefined,
  });
  if (!parsed.success) return;

  const row = await prisma.classroom.create({
    data: {
      name: parsed.data.name,
      level: parsed.data.level,
      departmentId: parsed.data.departmentId ?? null,
    },
  });
  await logAudit({ actorUserId: session.user.id, action: "CREATE_CLASS", metadataJson: { id: row.id } });
  revalidatePath("/portal/admin/academics");
}

async function createSubjectAction(formData: FormData) {
  "use server";
  const session = await requireAuth(["admin", "super_admin"]);
  const parsed = subjectSchema.safeParse({
    name: formData.get("name"),
    classId: formData.get("classId"),
  });
  if (!parsed.success) return;

  const row = await prisma.subject.create({ data: parsed.data });
  await logAudit({ actorUserId: session.user.id, action: "CREATE_SUBJECT", metadataJson: { id: row.id } });
  revalidatePath("/portal/admin/academics");
}

async function assignTeacherAction(formData: FormData) {
  "use server";
  const session = await requireAuth(["admin", "super_admin"]);
  const parsed = teacherClassAssignmentSchema.safeParse({
    teacherProfileId: formData.get("teacherProfileId"),
    classId: formData.get("classId"),
  });
  if (!parsed.success) return;

  const row = await prisma.teacherClassAssignment.create({ data: parsed.data });
  await logAudit({ actorUserId: session.user.id, action: "ASSIGN_TEACHER_CLASS", metadataJson: { id: row.id } });
  revalidatePath("/portal/admin/academics");
}

export default async function PortalAdminAcademicsPage() {
  const session = await requireAuth(["admin", "super_admin"]);

  const [sessions, terms, classes, subjects, teachers, assignments, departments] = await Promise.all([
    prisma.academicSession.findMany({ orderBy: { startDate: "desc" } }),
    prisma.term.findMany({ include: { session: true }, orderBy: { startDate: "desc" } }),
    prisma.classroom.findMany({ orderBy: { name: "asc" } }),
    prisma.subject.findMany({ include: { classRoom: true }, orderBy: { name: "asc" } }),
    prisma.teacherProfile.findMany({ orderBy: { fullName: "asc" } }),
    prisma.teacherClassAssignment.findMany({ include: { teacherProfile: true, classRoom: true }, orderBy: { id: "desc" } }),
    prisma.department.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <RoleShell role={session.user.role} title="Academic Structure">
      <div className="grid gap-6 xl:grid-cols-2">
        <form action={createSessionAction} className="rounded-xl border border-gray-200 p-4 dark:border-white/15">
          <h2 className="font-semibold text-navy dark:text-white">Create Academic Session</h2>
          <div className="mt-3 space-y-2">
            <input name="name" placeholder="2025/2026" className="w-full rounded border border-gray-300 px-3 py-2 text-sm" required />
            <input name="startDate" type="date" className="w-full rounded border border-gray-300 px-3 py-2 text-sm" required />
            <input name="endDate" type="date" className="w-full rounded border border-gray-300 px-3 py-2 text-sm" required />
            <button className="brand-btn-primary">Add Session</button>
          </div>
        </form>

        <form action={createTermAction} className="rounded-xl border border-gray-200 p-4 dark:border-white/15">
          <h2 className="font-semibold text-navy dark:text-white">Create Term</h2>
          <div className="mt-3 space-y-2">
            <input name="name" placeholder="First Term" className="w-full rounded border border-gray-300 px-3 py-2 text-sm" required />
            <select name="sessionId" className="w-full rounded border border-gray-300 px-3 py-2 text-sm" required>
              <option value="">Select session</option>
              {sessions.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <input name="startDate" type="date" className="w-full rounded border border-gray-300 px-3 py-2 text-sm" required />
            <input name="endDate" type="date" className="w-full rounded border border-gray-300 px-3 py-2 text-sm" required />
            <input name="registrationOpenAt" type="datetime-local" className="w-full rounded border border-gray-300 px-3 py-2 text-sm" />
            <input name="registrationCloseAt" type="datetime-local" className="w-full rounded border border-gray-300 px-3 py-2 text-sm" />
            <button className="brand-btn-primary">Add Term</button>
          </div>
        </form>

        <form action={createClassAction} className="rounded-xl border border-gray-200 p-4 dark:border-white/15">
          <h2 className="font-semibold text-navy dark:text-white">Create Class</h2>
          <div className="mt-3 space-y-2">
            <input name="name" placeholder="JSS 1A" className="w-full rounded border border-gray-300 px-3 py-2 text-sm" required />
            <input name="level" placeholder="college" className="w-full rounded border border-gray-300 px-3 py-2 text-sm" required />
            <select name="departmentId" className="w-full rounded border border-gray-300 px-3 py-2 text-sm">
              <option value="">No department</option>
              {departments.map((department) => <option key={department.id} value={department.id}>{department.name}</option>)}
            </select>
            <button className="brand-btn-primary">Add Class</button>
          </div>
        </form>

        <form action={createSubjectAction} className="rounded-xl border border-gray-200 p-4 dark:border-white/15">
          <h2 className="font-semibold text-navy dark:text-white">Create Subject</h2>
          <div className="mt-3 space-y-2">
            <input name="name" placeholder="Mathematics" className="w-full rounded border border-gray-300 px-3 py-2 text-sm" required />
            <select name="classId" className="w-full rounded border border-gray-300 px-3 py-2 text-sm" required>
              <option value="">Select class</option>
              {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <button className="brand-btn-primary">Add Subject</button>
          </div>
        </form>

        <form action={assignTeacherAction} className="rounded-xl border border-gray-200 p-4 dark:border-white/15 xl:col-span-2">
          <h2 className="font-semibold text-navy dark:text-white">Assign Teacher to Class</h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            <select name="teacherProfileId" className="rounded border border-gray-300 px-3 py-2 text-sm" required>
              <option value="">Select teacher</option>
              {teachers.map((t) => <option key={t.id} value={t.id}>{t.fullName}</option>)}
            </select>
            <select name="classId" className="rounded border border-gray-300 px-3 py-2 text-sm" required>
              <option value="">Select class</option>
              {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <button className="brand-btn-primary">Assign</button>
          </div>
        </form>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-gray-200 p-4 dark:border-white/15">
          <h3 className="font-semibold">Sessions</h3>
          <ul className="mt-2 space-y-1 text-sm">{sessions.map((s) => <li key={s.id}>{s.name}</li>)}</ul>
        </div>
        <div className="rounded-xl border border-gray-200 p-4 dark:border-white/15">
          <h3 className="font-semibold">Terms</h3>
          <ul className="mt-2 space-y-1 text-sm">
            {terms.map((t) => (
              <li key={t.id}>
                {t.name} ({t.session.name}){" "}
                {t.registrationOpenAt && t.registrationCloseAt
                  ? `· Reg: ${new Date(t.registrationOpenAt).toLocaleString()} - ${new Date(t.registrationCloseAt).toLocaleString()}`
                  : "· Reg: Always Open"}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl border border-gray-200 p-4 dark:border-white/15">
          <h3 className="font-semibold">Subjects</h3>
          <ul className="mt-2 space-y-1 text-sm">{subjects.map((s) => <li key={s.id}>{s.name} ({s.classRoom.name})</li>)}</ul>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-gray-200 p-4 dark:border-white/15">
        <h3 className="font-semibold">Teacher-Class Assignments</h3>
        <ul className="mt-2 space-y-1 text-sm">
          {assignments.map((a) => (
            <li key={a.id}>{a.teacherProfile.fullName} → {a.classRoom.name}</li>
          ))}
        </ul>
      </div>
    </RoleShell>
  );
}
