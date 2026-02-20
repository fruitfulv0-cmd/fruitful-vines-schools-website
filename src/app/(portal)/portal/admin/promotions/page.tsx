import { revalidatePath } from "next/cache";
import RoleShell from "@/components/portal/RoleShell";
import { requireAuth } from "@/lib/auth/rbac";
import { logAudit } from "@/lib/portal/audit";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const promoteSchema = z.object({
  fromClassId: z.string().uuid(),
  toClassId: z.string().uuid(),
});

async function promoteStudentsAction(formData: FormData) {
  "use server";
  const session = await requireAuth(["admin", "super_admin"]);
  const parsed = promoteSchema.safeParse({
    fromClassId: formData.get("fromClassId"),
    toClassId: formData.get("toClassId"),
  });
  if (!parsed.success) return;
  if (parsed.data.fromClassId === parsed.data.toClassId) return;

  const moved = await prisma.studentProfile.updateMany({
    where: { classId: parsed.data.fromClassId },
    data: { classId: parsed.data.toClassId },
  });

  await logAudit({
    actorUserId: session.user.id,
    action: "PROMOTE_STUDENTS_CLASS",
    metadataJson: {
      fromClassId: parsed.data.fromClassId,
      toClassId: parsed.data.toClassId,
      count: moved.count,
    },
  });

  revalidatePath("/portal/admin/promotions");
}

export default async function PortalAdminPromotionsPage() {
  const session = await requireAuth(["admin", "super_admin"]);
  const classes = await prisma.classroom.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { students: true } } },
  });

  return (
    <RoleShell role={session.user.role} title="Promotions & Rollovers">
      <p className="text-sm text-muted-light dark:text-gray-300">
        Bulk promote students from one class to another at session rollover.
      </p>

      <form action={promoteStudentsAction} className="mt-4 grid gap-2 rounded-xl border border-gray-200 p-4 text-sm dark:border-white/15 sm:grid-cols-3">
        <select name="fromClassId" className="rounded border border-gray-300 px-3 py-2" required>
          <option value="">From class</option>
          {classes.map((row) => (
            <option key={row.id} value={row.id}>
              {row.name} ({row._count.students} students)
            </option>
          ))}
        </select>
        <select name="toClassId" className="rounded border border-gray-300 px-3 py-2" required>
          <option value="">To class</option>
          {classes.map((row) => (
            <option key={row.id} value={row.id}>
              {row.name}
            </option>
          ))}
        </select>
        <button className="rounded bg-navy px-3 py-2 font-semibold text-white">Promote Students</button>
      </form>

      <div className="mt-6 rounded-xl border border-gray-200 p-4 dark:border-white/15">
        <h2 className="font-semibold text-navy dark:text-white">Current Enrollment by Class</h2>
        <ul className="mt-3 space-y-1 text-sm">
          {classes.map((row) => (
            <li key={row.id}>
              {row.name}: {row._count.students} students
            </li>
          ))}
        </ul>
      </div>
    </RoleShell>
  );
}
