import { revalidatePath } from "next/cache";
import { z } from "zod";
import RoleShell from "@/components/portal/RoleShell";
import { requireAuth } from "@/lib/auth/rbac";
import { logAudit } from "@/lib/portal/audit";
import { prisma } from "@/lib/prisma";

const createEventSchema = z.object({
  title: z.string().min(3),
  description: z.string().max(500).optional(),
  category: z.enum(["EXAM", "ACTIVITY"]),
  eventDate: z.string().min(1),
  sessionId: z.string().uuid(),
  termId: z.string().uuid().optional(),
  classId: z.string().uuid().optional(),
});

async function createScheduleEventAction(formData: FormData) {
  "use server";
  const session = await requireAuth(["admin", "super_admin"]);
  const parsed = createEventSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description") || undefined,
    category: formData.get("category"),
    eventDate: formData.get("eventDate"),
    sessionId: formData.get("sessionId"),
    termId: formData.get("termId") || undefined,
    classId: formData.get("classId") || undefined,
  });
  if (!parsed.success) return;

  const row = await prisma.scheduleEvent.create({
    data: {
      title: parsed.data.title,
      description: parsed.data.description?.trim() || null,
      category: parsed.data.category,
      eventDate: new Date(parsed.data.eventDate),
      sessionId: parsed.data.sessionId,
      termId: parsed.data.termId ?? null,
      classId: parsed.data.classId ?? null,
      createdById: session.user.id,
    },
  });

  await logAudit({
    actorUserId: session.user.id,
    action: "CREATE_SCHEDULE_EVENT",
    metadataJson: { scheduleEventId: row.id, category: row.category },
  });
  revalidatePath("/portal/admin/schedule");
  revalidatePath("/portal/schedule");
}

async function deleteScheduleEventAction(formData: FormData) {
  "use server";
  const session = await requireAuth(["admin", "super_admin"]);
  const eventId = String(formData.get("eventId") ?? "");
  if (!eventId) return;

  await prisma.scheduleEvent.delete({ where: { id: eventId } });
  await logAudit({
    actorUserId: session.user.id,
    action: "DELETE_SCHEDULE_EVENT",
    metadataJson: { eventId },
  });
  revalidatePath("/portal/admin/schedule");
  revalidatePath("/portal/schedule");
}

export default async function AdminSchedulePage() {
  const session = await requireAuth(["admin", "super_admin"]);
  const [events, sessions, terms, classes] = await Promise.all([
    prisma.scheduleEvent.findMany({
      orderBy: { eventDate: "asc" },
      include: {
        session: { select: { name: true } },
        term: { select: { name: true } },
        classRoom: { select: { name: true } },
      },
      take: 120,
    }),
    prisma.academicSession.findMany({ where: { isArchived: false }, orderBy: { startDate: "desc" } }),
    prisma.term.findMany({ where: { isArchived: false }, orderBy: [{ sessionId: "desc" }, { startDate: "asc" }] }),
    prisma.classroom.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <RoleShell role={session.user.role} title="Exam & Activity Schedule">
      <form action={createScheduleEventAction} className="rounded-xl border border-gray-200 p-4 dark:border-white/15">
        <h2 className="font-semibold text-navy dark:text-white">Create Event</h2>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <input name="title" placeholder="JS3 Mock Exam - Mathematics" className="rounded border border-gray-300 px-3 py-2 text-sm" required />
          <select name="category" defaultValue="EXAM" className="rounded border border-gray-300 px-3 py-2 text-sm">
            <option value="EXAM">Exam</option>
            <option value="ACTIVITY">Activity</option>
          </select>
          <input name="eventDate" type="datetime-local" className="rounded border border-gray-300 px-3 py-2 text-sm" required />
          <select name="sessionId" className="rounded border border-gray-300 px-3 py-2 text-sm" required>
            <option value="">Select session</option>
            {sessions.map((row) => (
              <option key={row.id} value={row.id}>
                {row.name}
              </option>
            ))}
          </select>
          <select name="termId" className="rounded border border-gray-300 px-3 py-2 text-sm">
            <option value="">All terms</option>
            {terms.map((row) => (
              <option key={row.id} value={row.id}>
                {row.name}
              </option>
            ))}
          </select>
          <select name="classId" className="rounded border border-gray-300 px-3 py-2 text-sm">
            <option value="">All classes</option>
            {classes.map((row) => (
              <option key={row.id} value={row.id}>
                {row.name}
              </option>
            ))}
          </select>
        </div>
        <textarea
          name="description"
          rows={3}
          placeholder="Optional details (venue, instructions, materials)."
          className="mt-2 w-full rounded border border-gray-300 px-3 py-2 text-sm"
        />
        <button className="brand-btn-primary mt-2">Create Event</button>
      </form>

      <div className="mt-6 space-y-2">
        {events.map((event) => (
          <article key={event.id} className="rounded border border-gray-200 px-3 py-3 dark:border-white/10">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold text-navy dark:text-white">{event.title}</p>
              <span className="rounded bg-primary/10 px-2 py-1 text-xs font-semibold text-primary">{event.category}</span>
            </div>
            <p className="mt-1 text-xs text-gray-500">
              {new Date(event.eventDate).toLocaleString()} · {event.session.name}
              {event.term ? ` · ${event.term.name}` : ""}
              {event.classRoom ? ` · ${event.classRoom.name}` : " · All classes"}
            </p>
            {event.description && <p className="mt-1 text-sm text-muted-light dark:text-gray-300">{event.description}</p>}
            <form action={deleteScheduleEventAction} className="mt-2">
              <input type="hidden" name="eventId" value={event.id} />
              <button className="rounded border border-rose-400 px-2 py-1 text-xs font-semibold text-rose-700 dark:text-rose-300">
                Delete
              </button>
            </form>
          </article>
        ))}
        {events.length === 0 && (
          <p className="text-sm text-muted-light dark:text-gray-300">No schedule events yet.</p>
        )}
      </div>
    </RoleShell>
  );
}
