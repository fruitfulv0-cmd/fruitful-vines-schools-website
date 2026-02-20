import RoleShell from "@/components/portal/RoleShell";
import { requireAuth } from "@/lib/auth/rbac";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

async function markAllReadAction() {
  "use server";
  const session = await requireAuth(["super_admin", "admin", "hod", "teacher", "student", "parent"]);
  await prisma.notification.updateMany({
    where: {
      recipientUserId: session.user.id,
      readAt: null,
    },
    data: { readAt: new Date() },
  });
  revalidatePath("/portal/notifications");
}

export default async function NotificationsPage() {
  const session = await requireAuth(["super_admin", "admin", "hod", "teacher", "student", "parent"]);

  const notifications = await prisma.notification.findMany({
    where: { recipientUserId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 120,
  });

  return (
    <RoleShell role={session.user.role} title="Notifications">
      <form action={markAllReadAction}>
        <button className="rounded bg-navy px-3 py-2 text-sm font-semibold text-white">Mark All as Read</button>
      </form>

      <div className="mt-4 space-y-2">
        {notifications.map((note) => (
          <article key={note.id} className="rounded border border-gray-200 px-3 py-3 dark:border-white/10">
            <div className="flex items-center justify-between gap-2">
              <p className="font-semibold text-navy dark:text-white">{note.title}</p>
              <span className={`rounded px-2 py-1 text-xs font-semibold ${note.readAt ? "bg-gray-100 text-gray-600" : "bg-emerald-100 text-emerald-700"}`}>
                {note.readAt ? "Read" : "Unread"}
              </span>
            </div>
            <p className="mt-1 text-sm text-muted-light dark:text-gray-300">{note.body}</p>
            <p className="mt-1 text-xs text-gray-500">{new Date(note.createdAt).toLocaleString()}</p>
            {note.link && (
              <a href={note.link} className="mt-2 inline-block text-xs font-semibold text-primary hover:underline">
                Open
              </a>
            )}
          </article>
        ))}
        {notifications.length === 0 && (
          <p className="text-sm text-muted-light dark:text-gray-300">No notifications yet.</p>
        )}
      </div>
    </RoleShell>
  );
}
