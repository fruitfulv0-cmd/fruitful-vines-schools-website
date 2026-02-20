import RoleShell from "@/components/portal/RoleShell";
import { requireRole } from "@/lib/auth/rbac";
import { getHodDepartmentScope } from "@/lib/portal/departments";
import { logAudit } from "@/lib/portal/audit";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

const batchActionSchema = z.object({
  batchId: z.string().uuid(),
});

function buildRedirect(params: { ok?: string; error?: string; status?: string }) {
  const query = new URLSearchParams();
  if (params.ok) query.set("ok", params.ok);
  if (params.error) query.set("error", params.error);
  if (params.status) query.set("status", params.status);
  const text = query.toString();
  return `/portal/hod/results${text ? `?${text}` : ""}`;
}

async function approveBatchAction(formData: FormData) {
  "use server";

  const session = await requireRole("hod");
  const { classIds: classScope } = await getHodDepartmentScope(session.user.id);
  const parsed = batchActionSchema.safeParse({ batchId: formData.get("batchId") });
  if (!parsed.success) {
    redirect(buildRedirect({ error: "Invalid batch selected." }));
  }
  if (classScope.length === 0) {
    redirect(buildRedirect({ error: "No department scope assigned. Contact admin." }));
  }

  const updated = await prisma.resultBatchUpload.updateMany({
    where: { id: parsed.data.batchId, classId: { in: classScope }, status: "DRAFT" },
    data: {
      status: "APPROVED",
      reviewedByUserId: session.user.id,
      reviewedAt: new Date(),
    },
  });

  if (updated.count === 0) {
    redirect(buildRedirect({ error: "Only draft batches can be approved." }));
  }

  await logAudit({
    actorUserId: session.user.id,
    action: "APPROVE_RESULT_BATCH",
    metadataJson: { batchId: parsed.data.batchId },
  });

  revalidatePath("/portal/hod/results");
  redirect(buildRedirect({ ok: "Batch approved successfully." }));
}

async function publishBatchAction(formData: FormData) {
  "use server";

  const session = await requireRole("hod");
  const { classIds: classScope } = await getHodDepartmentScope(session.user.id);
  const parsed = batchActionSchema.safeParse({ batchId: formData.get("batchId") });
  if (!parsed.success) {
    redirect(buildRedirect({ error: "Invalid batch selected." }));
  }
  if (classScope.length === 0) {
    redirect(buildRedirect({ error: "No department scope assigned. Contact admin." }));
  }

  const updated = await prisma.resultBatchUpload.updateMany({
    where: { id: parsed.data.batchId, classId: { in: classScope }, status: "APPROVED" },
    data: {
      status: "PUBLISHED",
      publishedByUserId: session.user.id,
      publishedAt: new Date(),
    },
  });

  if (updated.count === 0) {
    redirect(buildRedirect({ error: "Only approved batches can be published." }));
  }

  await logAudit({
    actorUserId: session.user.id,
    action: "PUBLISH_RESULT_BATCH",
    metadataJson: { batchId: parsed.data.batchId },
  });

  revalidatePath("/portal/hod/results");
  redirect(buildRedirect({ ok: "Batch published successfully." }));
}

interface Props {
  searchParams: Promise<{
    status?: string;
    ok?: string;
    error?: string;
  }>;
}

export default async function HodResultsPage({ searchParams }: Props) {
  const session = await requireRole("hod");
  const filters = await searchParams;
  const { classIds: classScope, department } = await getHodDepartmentScope(session.user.id);
  const selectedStatus =
    filters.status === "DRAFT" || filters.status === "APPROVED" || filters.status === "PUBLISHED"
      ? filters.status
      : "";

  const uploads =
    classScope.length === 0
      ? []
      : await prisma.resultBatchUpload.findMany({
          where: {
            classId: { in: classScope },
            ...(selectedStatus ? { status: selectedStatus } : {}),
          },
          orderBy: { createdAt: "desc" },
          take: 50,
          include: {
            classRoom: { select: { name: true } },
            subject: { select: { name: true } },
            term: { select: { name: true } },
            session: { select: { name: true } },
            uploader: { select: { firstName: true, lastName: true, email: true } },
            reviewedBy: { select: { firstName: true, lastName: true } },
            publishedBy: { select: { firstName: true, lastName: true } },
            _count: { select: { results: true } },
          },
        });

  return (
    <RoleShell role="hod" title="Result Review & Publish">
      <p className="text-sm text-muted-light dark:text-gray-300">
        HoD can review uploaded result batches and publish according to department policy.
      </p>
      {department && (
        <p className="mt-2 text-sm text-navy dark:text-white">
          Department: <span className="font-semibold">{department.name}</span>
        </p>
      )}
      {classScope.length === 0 && (
        <p className="mt-3 rounded border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:border-amber-500/40 dark:bg-amber-950/20 dark:text-amber-300">
          No department classes are assigned to this HoD account yet. Ask an admin to assign department and classes.
        </p>
      )}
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

      <form method="GET" className="mt-4 flex items-center gap-2 text-sm">
        <select name="status" defaultValue={selectedStatus} className="rounded border border-gray-300 px-3 py-2">
          <option value="">All statuses</option>
          <option value="DRAFT">Draft</option>
          <option value="APPROVED">Approved</option>
          <option value="PUBLISHED">Published</option>
        </select>
        <button className="rounded bg-navy px-3 py-2 font-semibold text-white">Apply Filter</button>
      </form>

      <div className="mt-4 space-y-2">
        {uploads.map((upload) => (
          <div key={upload.id} className="rounded border border-gray-200 px-3 py-3 text-sm dark:border-white/10">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold text-navy dark:text-white">
                {upload.classRoom.name} · {upload.subject.name}
              </p>
              <span className="rounded bg-gray-100 px-2 py-1 text-xs font-semibold text-gray-700 dark:bg-white/10 dark:text-gray-200">
                {upload.status}
              </span>
            </div>

            <p className="mt-1 text-xs text-gray-500">
              {upload.session.name} / {upload.term.name} · {upload.method} · {upload._count.results} results ·{" "}
              {new Date(upload.createdAt).toLocaleString()} · {upload.uploader.firstName} {upload.uploader.lastName}
            </p>

            <p className="mt-1 text-xs text-gray-500">
              Reviewed by:{" "}
              {upload.reviewedBy ? `${upload.reviewedBy.firstName} ${upload.reviewedBy.lastName}` : "Not yet"} ·
              Published by:{" "}
              {upload.publishedBy ? `${upload.publishedBy.firstName} ${upload.publishedBy.lastName}` : "Not yet"}
            </p>

            <div className="mt-3 flex items-center gap-2">
              {upload.status === "DRAFT" && (
                <form action={approveBatchAction}>
                  <input type="hidden" name="batchId" value={upload.id} />
                  <button className="rounded bg-slate-800 px-3 py-2 text-xs font-semibold text-white dark:bg-slate-200 dark:text-slate-900">
                    Approve
                  </button>
                </form>
              )}
              {upload.status === "APPROVED" && (
                <form action={publishBatchAction}>
                  <input type="hidden" name="batchId" value={upload.id} />
                  <button className="rounded bg-emerald-600 px-3 py-2 text-xs font-semibold text-white">
                    Publish
                  </button>
                </form>
              )}
            </div>
          </div>
        ))}
        {uploads.length === 0 && (
          <p className="text-sm text-muted-light dark:text-gray-300">No result uploads found.</p>
        )}
      </div>
    </RoleShell>
  );
}
