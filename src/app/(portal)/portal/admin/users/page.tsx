import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import RoleShell from "@/components/portal/RoleShell";
import { requireAuth, type Role } from "@/lib/auth/rbac";
import { createPortalUserSchema, roleSchema } from "@/lib/validation/schemas";
import { logAudit } from "@/lib/portal/audit";
import { isRoleTwoFactorRequired } from "@/lib/auth/two-factor-policy";
import { createUserTwoFactorBySuperAdmin, invalidateUserTwoFactorBySuperAdmin } from "@/lib/auth/two-factor-admin";
import { clearFailuresByEmail } from "@/lib/auth/rate-limit";

function canManagePrivilegedRoles(role: Role) {
  return role === "super_admin";
}

async function createUserAction(formData: FormData) {
  "use server";
  const session = await requireAuth(["admin", "super_admin"]);

  const parsed = createPortalUserSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    role: formData.get("role"),
  });

  if (!parsed.success) return;
  if (!canManagePrivilegedRoles(session.user.role) && ["admin", "super_admin"].includes(parsed.data.role)) {
    return;
  }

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
  const session = await requireAuth(["admin", "super_admin"]);

  const userId = String(formData.get("userId") ?? "");
  const role = roleSchema.safeParse(formData.get("role"));
  if (!role.success) return;

  const currentUser = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true },
  });
  if (!currentUser) return;

  if (
    !canManagePrivilegedRoles(session.user.role) &&
    (currentUser.role === "admin" || currentUser.role === "super_admin" || role.data === "admin" || role.data === "super_admin")
  ) {
    return;
  }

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

async function provisionTwoFactorAction(formData: FormData) {
  "use server";
  const session = await requireAuth(["super_admin"]);
  const userId = String(formData.get("userId") ?? "");
  if (!userId) return;

  const result = await createUserTwoFactorBySuperAdmin(userId);
  if (!result.ok) return;

  await logAudit({
    actorUserId: session.user.id,
    action: "CREATE_USER_2FA_ENROLLMENT",
    metadataJson: { userId, role: result.role },
  });

  revalidatePath("/portal/admin/users");
}

async function invalidateTwoFactorAction(formData: FormData) {
  "use server";
  const session = await requireAuth(["super_admin"]);
  const userId = String(formData.get("userId") ?? "");
  if (!userId) return;

  const result = await invalidateUserTwoFactorBySuperAdmin(userId);
  if (!result.ok) return;

  await logAudit({
    actorUserId: session.user.id,
    action: "INVALIDATE_USER_2FA",
    metadataJson: { userId, role: result.role },
  });

  revalidatePath("/portal/admin/users");
}

async function unlockUserSignInAction(formData: FormData) {
  "use server";
  const session = await requireAuth(["admin", "super_admin"]);
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!email) return;

  await clearFailuresByEmail(email);
  await logAudit({
    actorUserId: session.user.id,
    action: "UNLOCK_USER_SIGN_IN",
    metadataJson: { email },
  });
  revalidatePath("/portal/admin/users");
}

async function setUserActiveAction(formData: FormData) {
  "use server";
  const session = await requireAuth(["admin", "super_admin"]);
  const userId = String(formData.get("userId") ?? "");
  const active = String(formData.get("active") ?? "") === "true";
  if (!userId || userId === session.user.id) return;

  await prisma.user.update({
    where: { id: userId },
    data: { isActive: active },
  });

  await logAudit({
    actorUserId: session.user.id,
    action: active ? "ACTIVATE_USER" : "DEACTIVATE_USER",
    metadataJson: { userId, active },
  });
  revalidatePath("/portal/admin/users");
}

export default async function PortalAdminUsersPage() {
  const session = await requireAuth(["admin", "super_admin"]);
  const isSuperAdmin = canManagePrivilegedRoles(session.user.role);

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <RoleShell role={session.user.role} title="Users & Roles">
      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <form action={createUserAction} className="space-y-3 rounded-xl border border-gray-200 p-4 dark:border-white/15">
          <h2 className="font-display text-lg font-semibold text-navy dark:text-white">Create User</h2>
          <input name="firstName" placeholder="First name" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" required />
          <input name="lastName" placeholder="Last name" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" required />
          <input name="email" type="email" placeholder="Email" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" required />
          <input name="password" type="password" placeholder="Password" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" required />
          <select name="role" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" defaultValue="student">
            {isSuperAdmin && <option value="super_admin">Super Admin</option>}
            {isSuperAdmin && <option value="admin">Admin</option>}
            <option value="hod">HoD</option>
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
                <th className="px-3 py-2 text-left">Status</th>
                <th className="px-3 py-2 text-left">2FA</th>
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
                    <span className={`rounded px-2 py-1 text-xs font-semibold ${user.isActive ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-700"}`}>
                      {user.isActive ? "ACTIVE" : "INACTIVE"}
                    </span>
                  </td>
                  <td className="px-3 py-2">
                    {isRoleTwoFactorRequired(user.role) ? (
                      <div className="space-y-1 text-xs">
                        <p className={user.twoFactorEnabled && user.twoFactorSecretEncrypted ? "text-emerald-600" : "text-amber-600"}>
                          {user.twoFactorEnabled && user.twoFactorSecretEncrypted ? "Active" : "Enrollment required"}
                        </p>
                      </div>
                    ) : (
                      <span className="text-xs text-gray-500">Not required</span>
                    )}
                  </td>
                  <td className="px-3 py-2">
                    <div className="space-y-2">
                      <form action={updateRoleAction} className="flex items-center gap-2">
                        <input type="hidden" name="userId" value={user.id} />
                        <select
                          name="role"
                          defaultValue={user.role}
                          className="rounded border border-gray-300 px-2 py-1"
                          disabled={!isSuperAdmin && (user.role === "admin" || user.role === "super_admin")}
                        >
                          {isSuperAdmin && <option value="super_admin">super_admin</option>}
                          {isSuperAdmin && <option value="admin">admin</option>}
                          <option value="hod">hod</option>
                          <option value="teacher">teacher</option>
                          <option value="student">student</option>
                          <option value="parent">parent</option>
                        </select>
                        <button
                          className="rounded bg-navy px-2 py-1 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
                          disabled={!isSuperAdmin && (user.role === "admin" || user.role === "super_admin")}
                        >
                          Save
                        </button>
                      </form>

                      {isSuperAdmin && isRoleTwoFactorRequired(user.role) && (
                        <div className="flex items-center gap-2">
                          <form action={provisionTwoFactorAction}>
                            <input type="hidden" name="userId" value={user.id} />
                            <button className="rounded bg-emerald-600 px-2 py-1 text-xs font-semibold text-white">
                              Create 2FA
                            </button>
                          </form>
                          <form action={invalidateTwoFactorAction}>
                            <input type="hidden" name="userId" value={user.id} />
                            <button className="rounded bg-rose-600 px-2 py-1 text-xs font-semibold text-white">
                              Invalidate
                            </button>
                          </form>
                        </div>
                      )}

                      <form action={unlockUserSignInAction}>
                        <input type="hidden" name="email" value={user.email} />
                        <button className="rounded border border-amber-500 px-2 py-1 text-xs font-semibold text-amber-700 dark:text-amber-300">
                          Unlock Sign-In
                        </button>
                      </form>

                      {user.id !== session.user.id && (
                        <form action={setUserActiveAction}>
                          <input type="hidden" name="userId" value={user.id} />
                          <input type="hidden" name="active" value={user.isActive ? "false" : "true"} />
                          <button className={`rounded px-2 py-1 text-xs font-semibold ${user.isActive ? "border border-rose-500 text-rose-700 dark:text-rose-300" : "border border-emerald-500 text-emerald-700 dark:text-emerald-300"}`}>
                            {user.isActive ? "Deactivate User" : "Activate User"}
                          </button>
                        </form>
                      )}
                    </div>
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
