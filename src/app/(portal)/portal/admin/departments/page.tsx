import { revalidatePath } from "next/cache";
import RoleShell from "@/components/portal/RoleShell";
import { requireAuth } from "@/lib/auth/rbac";
import { departmentSchema } from "@/lib/validation/schemas";
import { logAudit } from "@/lib/portal/audit";
import { prisma } from "@/lib/prisma";

async function createDepartmentAction(formData: FormData) {
  "use server";
  const session = await requireAuth(["admin", "super_admin"]);
  const parsed = departmentSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description") || undefined,
    hodUserId: formData.get("hodUserId") || undefined,
  });
  if (!parsed.success) return;

  const row = await prisma.department.create({
    data: {
      name: parsed.data.name,
      description: parsed.data.description?.trim() || null,
      hodUserId: parsed.data.hodUserId ?? null,
    },
  });

  await logAudit({
    actorUserId: session.user.id,
    action: "CREATE_DEPARTMENT",
    metadataJson: { departmentId: row.id },
  });
  revalidatePath("/portal/admin/departments");
}

async function updateDepartmentHodAction(formData: FormData) {
  "use server";
  const session = await requireAuth(["admin", "super_admin"]);
  const departmentId = String(formData.get("departmentId") ?? "");
  const hodUserId = String(formData.get("hodUserId") ?? "");
  if (!departmentId) return;

  await prisma.department.update({
    where: { id: departmentId },
    data: { hodUserId: hodUserId || null },
  });

  await logAudit({
    actorUserId: session.user.id,
    action: "UPDATE_DEPARTMENT_HOD",
    metadataJson: { departmentId, hodUserId: hodUserId || null },
  });
  revalidatePath("/portal/admin/departments");
}

async function assignClassDepartmentAction(formData: FormData) {
  "use server";
  const session = await requireAuth(["admin", "super_admin"]);
  const classId = String(formData.get("classId") ?? "");
  const departmentId = String(formData.get("departmentId") ?? "");
  if (!classId) return;

  await prisma.classroom.update({
    where: { id: classId },
    data: { departmentId: departmentId || null },
  });

  await logAudit({
    actorUserId: session.user.id,
    action: "ASSIGN_CLASS_DEPARTMENT",
    metadataJson: { classId, departmentId: departmentId || null },
  });
  revalidatePath("/portal/admin/departments");
}

export default async function AdminDepartmentsPage() {
  const session = await requireAuth(["admin", "super_admin"]);

  const [departments, hodUsers, classes] = await Promise.all([
    prisma.department.findMany({
      orderBy: { name: "asc" },
      include: {
        hodUser: { select: { id: true, firstName: true, lastName: true, email: true } },
        classes: { select: { id: true, name: true } },
      },
    }),
    prisma.user.findMany({
      where: { role: "hod", isActive: true },
      orderBy: [{ firstName: "asc" }, { lastName: "asc" }],
      select: { id: true, firstName: true, lastName: true, email: true },
    }),
    prisma.classroom.findMany({
      orderBy: { name: "asc" },
      include: { department: { select: { id: true, name: true } } },
    }),
  ]);

  return (
    <RoleShell role={session.user.role} title="Departments">
      <div className="grid gap-6 xl:grid-cols-2">
        <form action={createDepartmentAction} className="rounded-xl border border-gray-200 p-4 dark:border-white/15">
          <h2 className="font-semibold text-navy dark:text-white">Create Department</h2>
          <div className="mt-3 space-y-2">
            <input name="name" placeholder="Science Department" className="w-full rounded border border-gray-300 px-3 py-2 text-sm" required />
            <textarea name="description" placeholder="Optional description" rows={3} className="w-full rounded border border-gray-300 px-3 py-2 text-sm" />
            <select name="hodUserId" className="w-full rounded border border-gray-300 px-3 py-2 text-sm">
              <option value="">Assign HoD later</option>
              {hodUsers.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.firstName} {user.lastName} ({user.email})
                </option>
              ))}
            </select>
            <button className="brand-btn-primary">Create Department</button>
          </div>
        </form>

        <form action={assignClassDepartmentAction} className="rounded-xl border border-gray-200 p-4 dark:border-white/15">
          <h2 className="font-semibold text-navy dark:text-white">Assign Class to Department</h2>
          <div className="mt-3 space-y-2">
            <select name="classId" className="w-full rounded border border-gray-300 px-3 py-2 text-sm" required>
              <option value="">Select class</option>
              {classes.map((classroom) => (
                <option key={classroom.id} value={classroom.id}>
                  {classroom.name} {classroom.department ? `(${classroom.department.name})` : "(Unassigned)"}
                </option>
              ))}
            </select>
            <select name="departmentId" className="w-full rounded border border-gray-300 px-3 py-2 text-sm">
              <option value="">Unassign from department</option>
              {departments.map((department) => (
                <option key={department.id} value={department.id}>
                  {department.name}
                </option>
              ))}
            </select>
            <button className="brand-btn-primary">Save Class Department</button>
          </div>
        </form>
      </div>

      <div className="mt-8 space-y-3">
        {departments.map((department) => (
          <article key={department.id} className="rounded-xl border border-gray-200 p-4 dark:border-white/15">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-navy dark:text-white">{department.name}</p>
                {department.description && (
                  <p className="text-sm text-muted-light dark:text-gray-300">{department.description}</p>
                )}
              </div>
              <span className="rounded bg-gray-100 px-2 py-1 text-xs text-gray-700 dark:bg-white/10 dark:text-gray-200">
                {department.classes.length} classes
              </span>
            </div>

            <form action={updateDepartmentHodAction} className="mt-3 flex flex-wrap items-center gap-2 text-sm">
              <input type="hidden" name="departmentId" value={department.id} />
              <select
                name="hodUserId"
                defaultValue={department.hodUser?.id ?? ""}
                className="min-w-[280px] rounded border border-gray-300 px-3 py-2"
              >
                <option value="">No HoD assigned</option>
                {hodUsers.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.firstName} {user.lastName} ({user.email})
                  </option>
                ))}
              </select>
              <button className="rounded bg-navy px-3 py-2 font-semibold text-white">Update HoD</button>
            </form>

            <p className="mt-2 text-xs text-gray-500">
              Classes: {department.classes.length > 0 ? department.classes.map((c) => c.name).join(", ") : "None"}
            </p>
          </article>
        ))}
        {departments.length === 0 && (
          <p className="text-sm text-muted-light dark:text-gray-300">No departments created yet.</p>
        )}
      </div>
    </RoleShell>
  );
}
