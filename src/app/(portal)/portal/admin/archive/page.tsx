import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import RoleShell from "@/components/portal/RoleShell";
import { requireAuth } from "@/lib/auth/rbac";
import { archivePastAcademicData } from "@/lib/portal/archive";
import { logAudit } from "@/lib/portal/audit";
import { prisma } from "@/lib/prisma";

function buildRedirect(params: { ok?: string; error?: string }) {
  const query = new URLSearchParams();
  if (params.ok) query.set("ok", params.ok);
  if (params.error) query.set("error", params.error);
  const text = query.toString();
  return `/portal/admin/archive${text ? `?${text}` : ""}`;
}

async function runArchiveAction() {
  "use server";
  const session = await requireAuth(["admin", "super_admin"]);
  try {
    const result = await archivePastAcademicData();
    await logAudit({
      actorUserId: session.user.id,
      action: "ARCHIVE_ACADEMIC_DATA",
      metadataJson: result,
    });
    revalidatePath("/portal/admin/archive");
    redirect(buildRedirect({ ok: `Archived ${result.archivedSessions} sessions and ${result.archivedTerms} terms.` }));
  } catch (error) {
    console.error("[archive] failed", error);
    redirect(buildRedirect({ error: "Archive operation failed." }));
  }
}

interface Props {
  searchParams: Promise<{
    ok?: string;
    error?: string;
  }>;
}

export default async function AdminArchivePage({ searchParams }: Props) {
  const session = await requireAuth(["admin", "super_admin"]);
  const filters = await searchParams;

  const [
    activeSessions,
    archivedSessions,
    activeTerms,
    archivedTerms,
  ] = await Promise.all([
    prisma.academicSession.count({ where: { isArchived: false } }),
    prisma.academicSession.count({ where: { isArchived: true } }),
    prisma.term.count({ where: { isArchived: false } }),
    prisma.term.count({ where: { isArchived: true } }),
  ]);

  return (
    <RoleShell role={session.user.role} title="Archive Academic Data">
      <p className="text-sm text-muted-light dark:text-gray-300">
        Archive past sessions/terms after their end date. This keeps active operations scoped to current data.
      </p>

      {filters.ok && (
        <p className="mt-3 rounded border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-950/20 dark:text-emerald-300">
          {filters.ok}
        </p>
      )}
      {filters.error && (
        <p className="mt-3 rounded border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-500/40 dark:bg-rose-950/20 dark:text-rose-300">
          {filters.error}
        </p>
      )}

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-200 p-4 dark:border-white/15">
          <p className="text-xs uppercase tracking-[0.18em] text-muted-light dark:text-gray-300">Sessions</p>
          <p className="mt-2 font-semibold text-navy dark:text-white">Active: {activeSessions}</p>
          <p className="text-sm text-muted-light dark:text-gray-300">Archived: {archivedSessions}</p>
        </div>
        <div className="rounded-xl border border-gray-200 p-4 dark:border-white/15">
          <p className="text-xs uppercase tracking-[0.18em] text-muted-light dark:text-gray-300">Terms</p>
          <p className="mt-2 font-semibold text-navy dark:text-white">Active: {activeTerms}</p>
          <p className="text-sm text-muted-light dark:text-gray-300">Archived: {archivedTerms}</p>
        </div>
      </div>

      <form action={runArchiveAction} className="mt-6 rounded-xl border border-gray-200 p-4 dark:border-white/15">
        <p className="text-sm text-navy dark:text-white">
          Run archive now (safe to run repeatedly; only non-archived records ending before today are updated).
        </p>
        <button className="brand-btn-primary mt-3">Run Archive</button>
      </form>
    </RoleShell>
  );
}
