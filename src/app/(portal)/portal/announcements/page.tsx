import RoleShell from "@/components/portal/RoleShell";
import type { AnnouncementAudience } from "@prisma/client";
import { requireAuth } from "@/lib/auth/rbac";
import { prisma } from "@/lib/prisma";

function getAudienceScope(role: string) {
  if (role === "admin" || role === "super_admin" || role === "hod") return null;
  if (role === "teacher") return ["ALL", "TEACHERS"];
  if (role === "student") return ["ALL", "STUDENTS"];
  if (role === "parent") return ["ALL", "PARENTS", "PTA", "BOARD"];
  return ["ALL"];
}

export default async function PortalAnnouncementsPage() {
  const session = await requireAuth(["super_admin", "admin", "hod", "teacher", "student", "parent"]);
  const audienceScope = getAudienceScope(session.user.role) as AnnouncementAudience[] | null;

  const announcements = await prisma.announcement.findMany({
    where: audienceScope ? { audience: { in: audienceScope } } : {},
    orderBy: { createdAt: "desc" },
    include: { author: { select: { firstName: true, lastName: true } } },
    take: 80,
  });

  return (
    <RoleShell role={session.user.role} title="Announcements">
      <div className="space-y-3">
        {announcements.map((announcement) => (
          <article key={announcement.id} className="rounded-xl border border-gray-200 p-4 dark:border-white/15">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold text-navy dark:text-white">{announcement.title}</p>
              <div className="flex items-center gap-1">
                <span className="rounded bg-primary/10 px-2 py-1 text-xs font-semibold text-primary">
                  {announcement.audience}
                </span>
                <span className="rounded bg-navy/10 px-2 py-1 text-xs font-semibold text-navy dark:bg-white/10 dark:text-white">
                  {announcement.category}
                </span>
              </div>
            </div>
            <p className="mt-2 text-sm text-muted-light dark:text-gray-300">{announcement.body}</p>
            <p className="mt-2 text-xs text-gray-500">
              {new Date(announcement.createdAt).toLocaleString()} ·{" "}
              {announcement.author ? `${announcement.author.firstName} ${announcement.author.lastName}` : "System"}
            </p>
          </article>
        ))}
        {announcements.length === 0 && (
          <p className="text-sm text-muted-light dark:text-gray-300">No announcements available.</p>
        )}
      </div>
    </RoleShell>
  );
}
