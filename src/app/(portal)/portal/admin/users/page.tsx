import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import RoleShell from "@/components/portal/RoleShell";
import { requireRole } from "@/lib/auth/rbac";
import { createPortalUserSchema, roleSchema } from "@/lib/validation/schemas";
import { logAudit } from "@/lib/portal/audit";

async function createUserAction(formData: FormData) {
  "use server";
  const session = await requireRole("admin");

  const parsed = createPortalUserSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    role: formData.get("role"),
  });

  if (!parsed.success) return;

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);

  const user = await prisma.user.create({
    data: {
      email: parsed.data.email.toLowerCase(),
      passwordHash,
      firstName: parsed.data.firstName,
      lastName: parsed.data.lastName,
      role: parsed.data.role,
    },
  });

  await logAudit({
    actorUserId: session.user.id,
    action: "CREATE_USER",
    metadataJson: { userId: user.id, role: user.role, email: user.email },
  });

  revalidatePath("/portal/admin/users");
}

async function updateRoleAction(formData: FormData) {
  "use server";
  const session = await requireRole("admin");

  const userId = String(formData.get("userId") ?? "");
  const role = roleSchema.safeParse(formData.get("role"));
  if (!role.success) return;

  await prisma.user.update({
    where: { id: userId },
    data: { role: role.data },
  });

  await logAudit({
    actorUserId: session.user.id,
    action: "UPDATE_ROLE",
    metadataJson: { userId, role: role.data },
  });

  revalidatePath("/portal/admin/users");
}

export default async function PortalAdminUsersPage() {
  await requireRole("admin");

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <RoleShell role="admin" title="Users & Roles">
      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <form action={createUserAction} className="space-y-3 rounded-xl border border-gray-200 p-4 dark:border-white/15">
          <h2 className="font-display text-lg font-semibold text-navy dark:text-white">Create User</h2>
          <input name="firstName" placeholder="First name" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" required />
          <input name="lastName" placeholder="Last name" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" required />
          <input name="email" type="email" placeholder="Email" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" required />
          <input name="password" type="password" placeholder="Password" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" required />
          <select name="role" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" defaultValue="student">
            <option value="admin">Admin</option>
            <option value="teacher">Teacher</option>
            <option value="student">Student</option>
            <option value="parent">Parent</option>
          </select>
          <button type="submit" className="brand-btn-primary w-full">Create User</button>
        </form>

        <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-white/15">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-slate-800">
              <tr>
                <th className="px-3 py-2 text-left">Name</th>
                <th className="px-3 py-2 text-left">Email</th>
                <th className="px-3 py-2 text-left">Role</th>
                <th className="px-3 py-2 text-left">Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-t border-gray-100 dark:border-white/10">
                  <td className="px-3 py-2">{user.firstName} {user.lastName}</td>
                  <td className="px-3 py-2">{user.email}</td>
                  <td className="px-3 py-2 capitalize">{user.role}</td>
                  <td className="px-3 py-2">
                    <form action={updateRoleAction} className="flex items-center gap-2">
                      <input type="hidden" name="userId" value={user.id} />
                      <select name="role" defaultValue={user.role} className="rounded border border-gray-300 px-2 py-1">
                        <option value="admin">admin</option>
                        <option value="teacher">teacher</option>
                        <option value="student">student</option>
                        <option value="parent">parent</option>
                      </select>
                      <button className="rounded bg-navy px-2 py-1 text-xs font-semibold text-white">Save</button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </RoleShell>
  );
}
