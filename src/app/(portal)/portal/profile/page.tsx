import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import RoleShell from "@/components/portal/RoleShell";
import { requireAuth } from "@/lib/auth/rbac";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/portal/audit";

const passwordComplexity = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

function buildRedirect(params: { ok?: string; error?: string }) {
  const query = new URLSearchParams();
  if (params.ok) query.set("ok", params.ok);
  if (params.error) query.set("error", params.error);
  return `/portal/profile${query.toString() ? `?${query.toString()}` : ""}`;
}

async function updateProfileAction(formData: FormData) {
  "use server";
  const session = await requireAuth(["super_admin", "admin", "hod", "teacher", "student", "parent"]);
  const firstName = String(formData.get("firstName") ?? "").trim();
  const lastName = String(formData.get("lastName") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const newPassword = String(formData.get("newPassword") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  if (!firstName || !lastName) {
    redirect(buildRedirect({ error: "First and last name are required." }));
  }

  const data: { firstName: string; lastName: string; phone: string | null; passwordHash?: string } = {
    firstName,
    lastName,
    phone: phone || null,
  };

  if (newPassword || confirmPassword) {
    if (newPassword !== confirmPassword) {
      redirect(buildRedirect({ error: "Password confirmation does not match." }));
    }
    if (!passwordComplexity.test(newPassword)) {
      redirect(buildRedirect({ error: "Password must have uppercase, lowercase, number, and 8+ characters." }));
    }
    data.passwordHash = await bcrypt.hash(newPassword, 12);
  }

  await prisma.user.update({
    where: { id: session.user.id },
    data,
  });

  await logAudit({
    actorUserId: session.user.id,
    action: "UPDATE_PROFILE",
    metadataJson: { passwordChanged: Boolean(data.passwordHash) },
  });

  redirect(buildRedirect({ ok: "Profile updated successfully." }));
}

interface Props {
  searchParams: Promise<{ ok?: string; error?: string }>;
}

export default async function ProfilePage({ searchParams }: Props) {
  const session = await requireAuth(["super_admin", "admin", "hod", "teacher", "student", "parent"]);
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { firstName: true, lastName: true, email: true, phone: true, role: true },
  });
  if (!user) {
    redirect("/portal/login");
  }
  const { ok, error } = await searchParams;

  return (
    <RoleShell role={session.user.role} title="My Profile">
      {ok && (
        <p className="rounded border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-950/20 dark:text-emerald-300">
          {ok}
        </p>
      )}
      {error && (
        <p className="mt-2 rounded border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-500/40 dark:bg-rose-950/20 dark:text-rose-300">
          {error}
        </p>
      )}

      <form action={updateProfileAction} className="mt-4 max-w-xl space-y-3 rounded-xl border border-gray-200 p-4 dark:border-white/15">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">Email</label>
          <input value={user.email} disabled className="w-full rounded border border-gray-300 bg-gray-100 px-3 py-2 text-sm" />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">First Name</label>
            <input name="firstName" defaultValue={user.firstName} className="w-full rounded border border-gray-300 px-3 py-2 text-sm" required />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">Last Name</label>
            <input name="lastName" defaultValue={user.lastName} className="w-full rounded border border-gray-300 px-3 py-2 text-sm" required />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">Phone</label>
          <input name="phone" defaultValue={user.phone ?? ""} className="w-full rounded border border-gray-300 px-3 py-2 text-sm" />
        </div>
        <div className="rounded border border-gray-200 p-3 dark:border-white/10">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-500">Change Password (Optional)</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <input name="newPassword" type="password" placeholder="New password" className="rounded border border-gray-300 px-3 py-2 text-sm" />
            <input name="confirmPassword" type="password" placeholder="Confirm password" className="rounded border border-gray-300 px-3 py-2 text-sm" />
          </div>
        </div>
        <button className="rounded bg-navy px-3 py-2 font-semibold text-white">Save Profile</button>
      </form>
    </RoleShell>
  );
}
