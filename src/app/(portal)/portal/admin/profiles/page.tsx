import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import RoleShell from "@/components/portal/RoleShell";
import { requireAuth } from "@/lib/auth/rbac";
import {
  studentProfileSchema,
  teacherProfileSchema,
  parentProfileSchema,
  parentStudentLinkSchema,
} from "@/lib/validation/schemas";
import { logAudit } from "@/lib/portal/audit";

async function createStudentProfileAction(formData: FormData) {
  "use server";
  const session = await requireAuth(["admin", "super_admin"]);

  const parsed = studentProfileSchema.safeParse({
    userId: formData.get("userId"),
    fullName: formData.get("fullName"),
    admissionNumber: formData.get("admissionNumber"),
    classId: formData.get("classId") || undefined,
  });
  if (!parsed.success) return;

  const row = await prisma.studentProfile.create({ data: parsed.data });
  await logAudit({
    actorUserId: session.user.id,
    action: "CREATE_STUDENT_PROFILE",
    metadataJson: { studentProfileId: row.id, userId: row.userId },
  });
  revalidatePath("/portal/admin/profiles");
}

async function createTeacherProfileAction(formData: FormData) {
  "use server";
  const session = await requireAuth(["admin", "super_admin"]);

  const parsed = teacherProfileSchema.safeParse({
    userId: formData.get("userId"),
    fullName: formData.get("fullName"),
  });
  if (!parsed.success) return;

  const row = await prisma.teacherProfile.create({ data: parsed.data });
  await logAudit({
    actorUserId: session.user.id,
    action: "CREATE_TEACHER_PROFILE",
    metadataJson: { teacherProfileId: row.id, userId: row.userId },
  });
  revalidatePath("/portal/admin/profiles");
}

async function createParentProfileAction(formData: FormData) {
  "use server";
  const session = await requireAuth(["admin", "super_admin"]);

  const parsed = parentProfileSchema.safeParse({
    userId: formData.get("userId"),
    fullName: formData.get("fullName"),
  });
  if (!parsed.success) return;

  const row = await prisma.parentProfile.create({ data: parsed.data });
  await logAudit({
    actorUserId: session.user.id,
    action: "CREATE_PARENT_PROFILE",
    metadataJson: { parentProfileId: row.id, userId: row.userId },
  });
  revalidatePath("/portal/admin/profiles");
}

async function linkParentStudentAction(formData: FormData) {
  "use server";
  const session = await requireAuth(["admin", "super_admin"]);

  const parsed = parentStudentLinkSchema.safeParse({
    parentProfileId: formData.get("parentProfileId"),
    studentProfileId: formData.get("studentProfileId"),
  });
  if (!parsed.success) return;

  const row = await prisma.parentStudentLink.create({ data: parsed.data });
  await logAudit({
    actorUserId: session.user.id,
    action: "LINK_PARENT_STUDENT",
    metadataJson: { linkId: row.id, ...parsed.data },
  });
  revalidatePath("/portal/admin/profiles");
}

export default async function PortalAdminProfilesPage() {
  const session = await requireAuth(["admin", "super_admin"]);

  const [classes, studentUsers, teacherUsers, parentUsers, parents, students, links] = await Promise.all([
    prisma.classroom.findMany({ orderBy: { name: "asc" } }),
    prisma.user.findMany({ where: { role: "student", studentProfile: null }, orderBy: { createdAt: "desc" } }),
    prisma.user.findMany({ where: { role: "teacher", teacherProfile: null }, orderBy: { createdAt: "desc" } }),
    prisma.user.findMany({ where: { role: "parent", parentProfile: null }, orderBy: { createdAt: "desc" } }),
    prisma.parentProfile.findMany({ orderBy: { fullName: "asc" } }),
    prisma.studentProfile.findMany({ orderBy: { fullName: "asc" } }),
    prisma.parentStudentLink.findMany({ include: { parentProfile: true, studentProfile: true }, orderBy: { id: "desc" }, take: 50 }),
  ]);

  return (
    <RoleShell role={session.user.role} title="Profiles & Parent Links">
      <div className="grid gap-6 xl:grid-cols-2">
        <form action={createStudentProfileAction} className="rounded-xl border border-gray-200 p-4 dark:border-white/15">
          <h2 className="font-semibold text-navy dark:text-white">Create Student Profile</h2>
          <div className="mt-3 space-y-2">
            <select name="userId" className="w-full rounded border border-gray-300 px-3 py-2 text-sm" required>
              <option value="">Select Student User</option>
              {studentUsers.map((u) => <option key={u.id} value={u.id}>{u.firstName} {u.lastName} ({u.email})</option>)}
            </select>
            <input name="fullName" placeholder="Full name" className="w-full rounded border border-gray-300 px-3 py-2 text-sm" required />
            <input name="admissionNumber" placeholder="Admission number" className="w-full rounded border border-gray-300 px-3 py-2 text-sm" required />
            <select name="classId" className="w-full rounded border border-gray-300 px-3 py-2 text-sm">
              <option value="">No class yet</option>
              {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <button className="brand-btn-primary">Save Student Profile</button>
          </div>
        </form>

        <form action={createTeacherProfileAction} className="rounded-xl border border-gray-200 p-4 dark:border-white/15">
          <h2 className="font-semibold text-navy dark:text-white">Create Teacher Profile</h2>
          <div className="mt-3 space-y-2">
            <select name="userId" className="w-full rounded border border-gray-300 px-3 py-2 text-sm" required>
              <option value="">Select Teacher User</option>
              {teacherUsers.map((u) => <option key={u.id} value={u.id}>{u.firstName} {u.lastName} ({u.email})</option>)}
            </select>
            <input name="fullName" placeholder="Full name" className="w-full rounded border border-gray-300 px-3 py-2 text-sm" required />
            <button className="brand-btn-primary">Save Teacher Profile</button>
          </div>
        </form>

        <form action={createParentProfileAction} className="rounded-xl border border-gray-200 p-4 dark:border-white/15">
          <h2 className="font-semibold text-navy dark:text-white">Create Parent Profile</h2>
          <div className="mt-3 space-y-2">
            <select name="userId" className="w-full rounded border border-gray-300 px-3 py-2 text-sm" required>
              <option value="">Select Parent User</option>
              {parentUsers.map((u) => <option key={u.id} value={u.id}>{u.firstName} {u.lastName} ({u.email})</option>)}
            </select>
            <input name="fullName" placeholder="Full name" className="w-full rounded border border-gray-300 px-3 py-2 text-sm" required />
            <button className="brand-btn-primary">Save Parent Profile</button>
          </div>
        </form>

        <form action={linkParentStudentAction} className="rounded-xl border border-gray-200 p-4 dark:border-white/15">
          <h2 className="font-semibold text-navy dark:text-white">Link Parent to Student</h2>
          <div className="mt-3 space-y-2">
            <select name="parentProfileId" className="w-full rounded border border-gray-300 px-3 py-2 text-sm" required>
              <option value="">Select Parent Profile</option>
              {parents.map((p) => <option key={p.id} value={p.id}>{p.fullName}</option>)}
            </select>
            <select name="studentProfileId" className="w-full rounded border border-gray-300 px-3 py-2 text-sm" required>
              <option value="">Select Student Profile</option>
              {students.map((s) => <option key={s.id} value={s.id}>{s.fullName}</option>)}
            </select>
            <button className="brand-btn-primary">Link</button>
          </div>
        </form>
      </div>

      <div className="mt-8">
        <h3 className="font-display text-lg font-semibold text-navy dark:text-white">Current Parent-Student Links</h3>
        <ul className="mt-3 space-y-2 text-sm">
          {links.map((link) => (
            <li key={link.id} className="rounded border border-gray-200 px-3 py-2 dark:border-white/10">
              {link.parentProfile.fullName} → {link.studentProfile.fullName}
            </li>
          ))}
        </ul>
      </div>
    </RoleShell>
  );
}
