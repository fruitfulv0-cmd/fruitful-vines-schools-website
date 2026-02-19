import { revalidatePath } from "next/cache";
import RoleShell from "@/components/portal/RoleShell";
import { requireRole } from "@/lib/auth/rbac";
import { announcementSchema } from "@/lib/validation/schemas";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/portal/audit";

async function createAnnouncementAction(formData: FormData) {
  "use server";
  const session = await requireRole("admin");

  const parsed = announcementSchema.safeParse({
    title: formData.get("title"),
    body: formData.get("body"),
    audience: formData.get("audience"),
  });
  if (!parsed.success) return;

  const row = await prisma.announcement.create({
    data: {
      title: parsed.data.title,
      body: parsed.data.body,
      audience: parsed.data.audience,
      authorId: session.user.id,
    },
  });

  await logAudit({
    actorUserId: session.user.id,
    action: "CREATE_ANNOUNCEMENT",
    metadataJson: { announcementId: row.id, audience: row.audience },
  });

  revalidatePath("/portal/admin/announcements");
}

export default async function PortalAdminAnnouncementsPage() {
  await requireRole("admin");

  const announcements = await prisma.announcement.findMany({
    orderBy: { createdAt: "desc" },
    include: { author: true },
  });

  return (
    <RoleShell role="admin" title="Announcements">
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
          </select>
          <button className="brand-btn-primary w-fit">Publish</button>
        </div>
      </form>

      <div className="mt-8 space-y-3">
        {announcements.map((ann) => (
          <article key={ann.id} className="rounded-xl border border-gray-200 p-4 dark:border-white/15">
            <div className="flex items-center justify-between gap-2">
              <p className="font-semibold text-navy dark:text-white">{ann.title}</p>
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
                {ann.audience}
              </span>
            </div>
            <p className="mt-2 text-sm text-muted-light dark:text-gray-300">{ann.body}</p>
            <p className="mt-2 text-xs text-gray-500">
              {new Date(ann.createdAt).toLocaleString()} by {ann.author ? `${ann.author.firstName} ${ann.author.lastName}` : "System"}
            </p>
          </article>
        ))}
      </div>
    </RoleShell>
  );
}
