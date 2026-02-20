import { revalidatePath } from "next/cache";
import type { Role } from "@prisma/client";
import RoleShell from "@/components/portal/RoleShell";
import { requireAuth } from "@/lib/auth/rbac";
import { announcementSchema } from "@/lib/validation/schemas";
import { notifyUsers } from "@/lib/portal/notifications";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/portal/audit";

async function createAnnouncementAction(formData: FormData) {
  "use server";
  const session = await requireAuth(["admin", "super_admin"]);

  const parsed = announcementSchema.safeParse({
    title: formData.get("title"),
    body: formData.get("body"),
    audience: formData.get("audience"),
    category: formData.get("category"),
  });
  if (!parsed.success) return;

  const row = await prisma.announcement.create({
    data: {
      title: parsed.data.title,
      body: parsed.data.body,
      audience: parsed.data.audience,
      category: parsed.data.category,
      authorId: session.user.id,
    },
  });

  await logAudit({
    actorUserId: session.user.id,
    action: "CREATE_ANNOUNCEMENT",
    metadataJson: { announcementId: row.id, audience: row.audience, category: row.category },
  });

  const recipientRoles: Role[] =
    row.audience === "ALL"
      ? ["super_admin", "admin", "hod", "teacher", "student", "parent"]
      : row.audience === "TEACHERS"
      ? ["teacher"]
      : row.audience === "STUDENTS"
      ? ["student"]
      : row.audience === "PARENTS" || row.audience === "PTA" || row.audience === "BOARD"
      ? ["parent"]
      : [];

  if (recipientRoles.length > 0) {
    const recipients = await prisma.user.findMany({
      where: { role: { in: recipientRoles }, isActive: true },
      select: { id: true },
    });
    await notifyUsers({
      recipientUserIds: recipients.map((user) => user.id),
      title: `Announcement: ${row.title}`,
      body: row.body,
      link: "/portal/announcements",
      kind: "announcement",
      metadataJson: { announcementId: row.id, category: row.category, audience: row.audience },
    });
  }

  revalidatePath("/portal/admin/announcements");
}

async function updateAnnouncementAction(formData: FormData) {
  "use server";
  const session = await requireAuth(["admin", "super_admin"]);
  const announcementId = String(formData.get("announcementId") ?? "");
  if (!announcementId) return;

  const parsed = announcementSchema.safeParse({
    title: formData.get("title"),
    body: formData.get("body"),
    audience: formData.get("audience"),
    category: formData.get("category"),
  });
  if (!parsed.success) return;

  await prisma.announcement.update({
    where: { id: announcementId },
    data: {
      title: parsed.data.title,
      body: parsed.data.body,
      audience: parsed.data.audience,
      category: parsed.data.category,
    },
  });

  await logAudit({
    actorUserId: session.user.id,
    action: "UPDATE_ANNOUNCEMENT",
    metadataJson: { announcementId },
  });

  revalidatePath("/portal/admin/announcements");
}

async function deleteAnnouncementAction(formData: FormData) {
  "use server";
  const session = await requireAuth(["admin", "super_admin"]);
  const announcementId = String(formData.get("announcementId") ?? "");
  if (!announcementId) return;

  await prisma.announcement.delete({
    where: { id: announcementId },
  });

  await logAudit({
    actorUserId: session.user.id,
    action: "DELETE_ANNOUNCEMENT",
    metadataJson: { announcementId },
  });
  revalidatePath("/portal/admin/announcements");
}

export default async function PortalAdminAnnouncementsPage() {
  const session = await requireAuth(["admin", "super_admin"]);

  const announcements = await prisma.announcement.findMany({
    orderBy: { createdAt: "desc" },
    include: { author: true },
  });

  return (
    <RoleShell role={session.user.role} title="Announcements">
      <form action={createAnnouncementAction} className="rounded-xl border border-gray-200 p-4 dark:border-white/15">
        <h2 className="font-display text-lg font-semibold text-navy dark:text-white">Create Announcement</h2>
        <div className="mt-3 grid gap-2">
          <input name="title" placeholder="Title" className="rounded border border-gray-300 px-3 py-2 text-sm" required />
          <textarea name="body" placeholder="Announcement details" rows={4} className="rounded border border-gray-300 px-3 py-2 text-sm" required />
          <select name="audience" className="rounded border border-gray-300 px-3 py-2 text-sm" defaultValue="ALL">
            <option value="ALL">ALL</option>
            <option value="TEACHERS">TEACHERS</option>
            <option value="STUDENTS">STUDENTS</option>
            <option value="PARENTS">PARENTS</option>
            <option value="PTA">PTA</option>
            <option value="BOARD">BOARD</option>
          </select>
          <select name="category" className="rounded border border-gray-300 px-3 py-2 text-sm" defaultValue="GENERAL">
            <option value="GENERAL">General</option>
            <option value="PTA">PTA</option>
            <option value="BOARD">Board</option>
            <option value="EXAM">Exam</option>
            <option value="ACTIVITY">Activity</option>
            <option value="SCHOLARSHIP">Scholarship</option>
          </select>
          <button className="brand-btn-primary w-fit">Publish</button>
        </div>
      </form>

      <div className="mt-8 space-y-3">
        {announcements.map((ann) => (
          <article key={ann.id} className="rounded-xl border border-gray-200 p-4 dark:border-white/15">
            <div className="flex items-center justify-between gap-2">
              <p className="font-semibold text-navy dark:text-white">{ann.title}</p>
              <div className="flex items-center gap-1">
                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
                  {ann.audience}
                </span>
                <span className="rounded-full bg-navy/10 px-2 py-0.5 text-xs font-semibold text-navy dark:bg-white/10 dark:text-white">
                  {ann.category}
                </span>
              </div>
            </div>
            <p className="mt-2 text-sm text-muted-light dark:text-gray-300">{ann.body}</p>
            <p className="mt-2 text-xs text-gray-500">
              {new Date(ann.createdAt).toLocaleString()} by {ann.author ? `${ann.author.firstName} ${ann.author.lastName}` : "System"}
            </p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <form action={updateAnnouncementAction} className="grid gap-2 rounded border border-gray-200 p-3 dark:border-white/10">
                <input type="hidden" name="announcementId" value={ann.id} />
                <input name="title" defaultValue={ann.title} className="rounded border border-gray-300 px-2 py-1 text-xs" required />
                <textarea name="body" defaultValue={ann.body} rows={2} className="rounded border border-gray-300 px-2 py-1 text-xs" required />
                <select name="audience" defaultValue={ann.audience ?? "ALL"} className="rounded border border-gray-300 px-2 py-1 text-xs">
                  <option value="ALL">ALL</option>
                  <option value="TEACHERS">TEACHERS</option>
                  <option value="STUDENTS">STUDENTS</option>
                  <option value="PARENTS">PARENTS</option>
                  <option value="PTA">PTA</option>
                  <option value="BOARD">BOARD</option>
                </select>
                <select name="category" defaultValue={ann.category} className="rounded border border-gray-300 px-2 py-1 text-xs">
                  <option value="GENERAL">General</option>
                  <option value="PTA">PTA</option>
                  <option value="BOARD">Board</option>
                  <option value="EXAM">Exam</option>
                  <option value="ACTIVITY">Activity</option>
                  <option value="SCHOLARSHIP">Scholarship</option>
                </select>
                <button className="rounded bg-navy px-2 py-1 text-xs font-semibold text-white">Update</button>
              </form>
              <form action={deleteAnnouncementAction} className="flex items-start justify-end">
                <input type="hidden" name="announcementId" value={ann.id} />
                <button className="rounded border border-rose-400 px-3 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300">
                  Delete
                </button>
              </form>
            </div>
          </article>
        ))}
      </div>
    </RoleShell>
  );
}
