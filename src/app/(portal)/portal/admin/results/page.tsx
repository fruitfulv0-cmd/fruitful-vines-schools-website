import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Prisma, ResultBatchStatus } from "@prisma/client";
import RoleShell from "@/components/portal/RoleShell";
import { requireAuth } from "@/lib/auth/rbac";
import { logAudit } from "@/lib/portal/audit";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const batchIdSchema = z.string().uuid();
const batchIdsSchema = z.array(z.string().uuid()).min(1);
const statusSchema = z.enum(["DRAFT", "APPROVED", "PUBLISHED"]);

function getFilterValue(formData: FormData, key: string) {
  const value = String(formData.get(key) ?? "").trim();
  return value || undefined;
}

function buildRedirect(params: {
  status?: string;
  classId?: string;
  sessionId?: string;
  termId?: string;
  ok?: string;
  error?: string;
}) {
  const query = new URLSearchParams();
  if (params.status) query.set("status", params.status);
  if (params.classId) query.set("classId", params.classId);
  if (params.sessionId) query.set("sessionId", params.sessionId);
  if (params.termId) query.set("termId", params.termId);
  if (params.ok) query.set("ok", params.ok);
  if (params.error) query.set("error", params.error);
  const text = query.toString();
  return `/portal/admin/results${text ? `?${text}` : ""}`;
}

function extractFilters(formData: FormData) {
  return {
    status: getFilterValue(formData, "statusFilter"),
    classId: getFilterValue(formData, "classIdFilter"),
    sessionId: getFilterValue(formData, "sessionIdFilter"),
    termId: getFilterValue(formData, "termIdFilter"),
  };
}

function FilterHiddenInputs(props: {
  selectedStatus: string;
  selectedClassId: string;
  selectedSessionId: string;
  selectedTermId: string;
}) {
  return (
    <>
      <input type="hidden" name="statusFilter" value={props.selectedStatus} />
      <input type="hidden" name="classIdFilter" value={props.selectedClassId} />
      <input type="hidden" name="sessionIdFilter" value={props.selectedSessionId} />
      <input type="hidden" name="termIdFilter" value={props.selectedTermId} />
    </>
  );
}

async function bulkApproveBatchesAction(formData: FormData) {
  "use server";
  const session = await requireAuth(["admin", "super_admin"]);
  const filters = extractFilters(formData);
  const parsedBatchIds = batchIdsSchema.safeParse(
    [...new Set(formData.getAll("batchIds").map((value) => String(value).trim()).filter(Boolean))]
  );
  if (!parsedBatchIds.success) {
    redirect(buildRedirect({ ...filters, error: "Select at least one batch to approve." }));
  }

  const eligible = await prisma.resultBatchUpload.findMany({
    where: { id: { in: parsedBatchIds.data }, status: "DRAFT" },
    select: { id: true },
  });
  if (eligible.length === 0) {
    redirect(buildRedirect({ ...filters, error: "None of the selected batches are in draft state." }));
  }

  const now = new Date();
  await prisma.$transaction(async (tx) => {
    for (const row of eligible) {
      await tx.resultBatchUpload.update({
        where: { id: row.id },
        data: {
          status: "APPROVED",
          reviewedBy: { connect: { id: session.user.id } },
          reviewedAt: now,
        },
      });
    }
  });

  await logAudit({
    actorUserId: session.user.id,
    action: "BULK_APPROVE_RESULT_BATCH_ADMIN",
    metadataJson: {
      selectedCount: parsedBatchIds.data.length,
      approvedCount: eligible.length,
      batchIds: eligible.map((row) => row.id),
    },
  });

  revalidatePath("/portal/admin/results");
  redirect(buildRedirect({ ...filters, ok: `Approved ${eligible.length} selected batch(es).` }));
}

async function bulkPublishBatchesAction(formData: FormData) {
  "use server";
  const session = await requireAuth(["admin", "super_admin"]);
  const filters = extractFilters(formData);
  const parsedBatchIds = batchIdsSchema.safeParse(
    [...new Set(formData.getAll("batchIds").map((value) => String(value).trim()).filter(Boolean))]
  );
  if (!parsedBatchIds.success) {
    redirect(buildRedirect({ ...filters, error: "Select at least one batch to publish." }));
  }

  const eligible = await prisma.resultBatchUpload.findMany({
    where: { id: { in: parsedBatchIds.data }, status: "APPROVED" },
    select: { id: true },
  });
  if (eligible.length === 0) {
    redirect(buildRedirect({ ...filters, error: "None of the selected batches are approved yet." }));
  }

  const now = new Date();
  await prisma.$transaction(async (tx) => {
    for (const row of eligible) {
      await tx.resultBatchUpload.update({
        where: { id: row.id },
        data: {
          status: "PUBLISHED",
          publishedBy: { connect: { id: session.user.id } },
          publishedAt: now,
        },
      });
    }
  });

  await logAudit({
    actorUserId: session.user.id,
    action: "BULK_PUBLISH_RESULT_BATCH_ADMIN",
    metadataJson: {
      selectedCount: parsedBatchIds.data.length,
      publishedCount: eligible.length,
      batchIds: eligible.map((row) => row.id),
    },
  });

  revalidatePath("/portal/admin/results");
  redirect(buildRedirect({ ...filters, ok: `Published ${eligible.length} selected batch(es).` }));
}

async function approveBatchAction(formData: FormData) {
  "use server";
  const session = await requireAuth(["admin", "super_admin"]);
  const filters = extractFilters(formData);
  const batchId = batchIdSchema.safeParse(formData.get("batchId"));
  if (!batchId.success) {
    redirect(buildRedirect({ ...filters, error: "Invalid batch selected." }));
  }

  const row = await prisma.resultBatchUpload.findFirst({
    where: { id: batchId.data, status: "DRAFT" },
    select: { id: true },
  });
  if (!row) {
    redirect(buildRedirect({ ...filters, error: "Only draft batches can be approved." }));
  }

  await prisma.resultBatchUpload.update({
    where: { id: row.id },
    data: {
      status: "APPROVED",
      reviewedBy: { connect: { id: session.user.id } },
      reviewedAt: new Date(),
    },
  });

  await logAudit({
    actorUserId: session.user.id,
    action: "APPROVE_RESULT_BATCH_ADMIN",
    metadataJson: { batchId: batchId.data },
  });

  revalidatePath("/portal/admin/results");
  redirect(buildRedirect({ ...filters, ok: "Batch approved successfully." }));
}

async function publishBatchAction(formData: FormData) {
  "use server";
  const session = await requireAuth(["admin", "super_admin"]);
  const filters = extractFilters(formData);
  const batchId = batchIdSchema.safeParse(formData.get("batchId"));
  if (!batchId.success) {
    redirect(buildRedirect({ ...filters, error: "Invalid batch selected." }));
  }

  const row = await prisma.resultBatchUpload.findFirst({
    where: { id: batchId.data, status: "APPROVED" },
    select: { id: true },
  });
  if (!row) {
    redirect(buildRedirect({ ...filters, error: "Only approved batches can be published." }));
  }

  await prisma.resultBatchUpload.update({
    where: { id: row.id },
    data: {
      status: "PUBLISHED",
      publishedBy: { connect: { id: session.user.id } },
      publishedAt: new Date(),
    },
  });

  await logAudit({
    actorUserId: session.user.id,
    action: "PUBLISH_RESULT_BATCH_ADMIN",
    metadataJson: { batchId: batchId.data },
  });

  revalidatePath("/portal/admin/results");
  redirect(buildRedirect({ ...filters, ok: "Batch published successfully." }));
}

async function overrideBatchStatusAction(formData: FormData) {
  "use server";
  const session = await requireAuth(["admin", "super_admin"]);
  const filters = extractFilters(formData);

  if (session.user.role !== "super_admin") {
    redirect(buildRedirect({ ...filters, error: "Only Super Admin can override result status." }));
  }

  const batchId = batchIdSchema.safeParse(formData.get("batchId"));
  const targetStatus = statusSchema.safeParse(formData.get("targetStatus"));
  const reason = String(formData.get("reason") ?? "").trim();
  if (!batchId.success || !targetStatus.success) {
    redirect(buildRedirect({ ...filters, error: "Invalid override request." }));
  }

  const row = await prisma.resultBatchUpload.findUnique({
    where: { id: batchId.data },
    select: { id: true, status: true },
  });
  if (!row) {
    redirect(buildRedirect({ ...filters, error: "Batch not found." }));
  }

  const now = new Date();
  let data: Prisma.ResultBatchUploadUpdateInput;
  if (targetStatus.data === ResultBatchStatus.DRAFT) {
    data = {
      status: ResultBatchStatus.DRAFT,
      reviewedBy: { disconnect: true },
      reviewedAt: null,
      publishedBy: { disconnect: true },
      publishedAt: null,
    };
  } else if (targetStatus.data === ResultBatchStatus.APPROVED) {
    data = {
      status: ResultBatchStatus.APPROVED,
      reviewedBy: { connect: { id: session.user.id } },
      reviewedAt: now,
      publishedBy: { disconnect: true },
      publishedAt: null,
    };
  } else {
    data = {
      status: ResultBatchStatus.PUBLISHED,
      reviewedBy: { connect: { id: session.user.id } },
      reviewedAt: now,
      publishedBy: { connect: { id: session.user.id } },
      publishedAt: now,
    };
  }

  await prisma.resultBatchUpload.update({
    where: { id: batchId.data },
    data,
  });

  await logAudit({
    actorUserId: session.user.id,
    action: "OVERRIDE_RESULT_BATCH_STATUS",
    metadataJson: {
      batchId: batchId.data,
      previousStatus: row.status,
      nextStatus: targetStatus.data,
      reason: reason || null,
    },
  });

  revalidatePath("/portal/admin/results");
  redirect(buildRedirect({ ...filters, ok: `Batch overridden to ${targetStatus.data}.` }));
}

interface Props {
  searchParams: Promise<{
    status?: string;
    classId?: string;
    sessionId?: string;
    termId?: string;
    ok?: string;
    error?: string;
  }>;
}

export default async function PortalAdminResultsPage({ searchParams }: Props) {
  const session = await requireAuth(["admin", "super_admin"]);
  const filters = await searchParams;
  const isSuperAdmin = session.user.role === "super_admin";

  const parsedStatus = statusSchema.safeParse(filters.status);
  const selectedStatus = parsedStatus.success ? parsedStatus.data : "";
  const selectedClassId = filters.classId ?? "";
  const selectedSessionId = filters.sessionId ?? "";
  const selectedTermId = filters.termId ?? "";
  const exportParams = new URLSearchParams();
  if (selectedStatus) exportParams.set("status", selectedStatus);
  if (selectedClassId) exportParams.set("classId", selectedClassId);
  if (selectedSessionId) exportParams.set("sessionId", selectedSessionId);
  if (selectedTermId) exportParams.set("termId", selectedTermId);
  const exportHref = `/api/results/batches/export${exportParams.toString() ? `?${exportParams.toString()}` : ""}`;

  const where: Prisma.ResultBatchUploadWhereInput = {};
  if (selectedStatus) where.status = selectedStatus as ResultBatchStatus;
  if (selectedClassId) where.classId = selectedClassId;
  if (selectedSessionId) where.sessionId = selectedSessionId;
  if (selectedTermId) where.termId = selectedTermId;

  const [uploads, classes, sessions, terms] = await Promise.all([
    prisma.resultBatchUpload.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 80,
      include: {
        classRoom: { select: { name: true } },
        subject: { select: { name: true } },
        session: { select: { name: true } },
        term: { select: { name: true } },
        uploader: { select: { firstName: true, lastName: true, email: true } },
        reviewedBy: { select: { firstName: true, lastName: true } },
        publishedBy: { select: { firstName: true, lastName: true } },
        _count: { select: { results: true } },
      },
    }),
    prisma.classroom.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.academicSession.findMany({ orderBy: { startDate: "desc" }, select: { id: true, name: true } }),
    prisma.term.findMany({
      where: selectedSessionId ? { sessionId: selectedSessionId } : undefined,
      orderBy: { startDate: "desc" },
      select: { id: true, name: true, sessionId: true },
    }),
  ]);

  return (
    <RoleShell role={session.user.role} title="Result Oversight">
      <p className="text-sm text-muted-light dark:text-gray-300">
        Monitor batch upload lifecycle, enforce approvals, and publish result batches.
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

      <form method="GET" className="mt-4 grid gap-2 rounded-xl border border-gray-200 p-4 text-sm dark:border-white/15 sm:grid-cols-5">
        <select name="status" defaultValue={selectedStatus} className="rounded border border-gray-300 px-3 py-2">
          <option value="">All statuses</option>
          <option value="DRAFT">Draft</option>
          <option value="APPROVED">Approved</option>
          <option value="PUBLISHED">Published</option>
        </select>
        <select name="classId" defaultValue={selectedClassId} className="rounded border border-gray-300 px-3 py-2">
          <option value="">All classes</option>
          {classes.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
        <select name="sessionId" defaultValue={selectedSessionId} className="rounded border border-gray-300 px-3 py-2">
          <option value="">All sessions</option>
          {sessions.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
        <select name="termId" defaultValue={selectedTermId} className="rounded border border-gray-300 px-3 py-2">
          <option value="">All terms</option>
          {terms.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
        <button className="rounded bg-navy px-3 py-2 font-semibold text-white">Apply Filters</button>
      </form>

      {uploads.length > 0 && (
        <form className="mt-4 rounded-xl border border-gray-200 p-4 text-sm dark:border-white/15">
          <FilterHiddenInputs
            selectedStatus={selectedStatus}
            selectedClassId={selectedClassId}
            selectedSessionId={selectedSessionId}
            selectedTermId={selectedTermId}
          />
          <div className="flex flex-wrap items-center gap-2">
            <button
              formAction={bulkApproveBatchesAction}
              className="rounded bg-slate-800 px-3 py-2 text-xs font-semibold text-white dark:bg-slate-200 dark:text-slate-900"
            >
              Approve Selected
            </button>
            <button
              formAction={bulkPublishBatchesAction}
              className="rounded bg-emerald-600 px-3 py-2 text-xs font-semibold text-white"
            >
              Publish Selected
            </button>
            <Link
              href={exportHref}
              className="rounded bg-navy px-3 py-2 text-xs font-semibold text-white"
            >
              Export Filtered CSV
            </Link>
          </div>

          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {uploads.map((upload) => (
              <label key={`bulk-${upload.id}`} className="flex items-center gap-2 rounded border border-gray-200 px-3 py-2 text-xs dark:border-white/10">
                <input type="checkbox" name="batchIds" value={upload.id} className="size-4" />
                <span className="font-semibold">{upload.classRoom.name} · {upload.subject.name}</span>
                <span className="text-gray-500">({upload.status})</span>
              </label>
            ))}
          </div>
        </form>
      )}

      <div className="mt-5 space-y-3">
        {uploads.map((upload) => (
          <div key={upload.id} className="rounded-xl border border-gray-200 p-4 text-sm dark:border-white/10">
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
              Reviewed: {upload.reviewedBy ? `${upload.reviewedBy.firstName} ${upload.reviewedBy.lastName}` : "No"} ·
              Published: {upload.publishedBy ? `${upload.publishedBy.firstName} ${upload.publishedBy.lastName}` : "No"}
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              <form action={approveBatchAction}>
                <input type="hidden" name="batchId" value={upload.id} />
                <FilterHiddenInputs
                  selectedStatus={selectedStatus}
                  selectedClassId={selectedClassId}
                  selectedSessionId={selectedSessionId}
                  selectedTermId={selectedTermId}
                />
                <button
                  className="rounded bg-slate-800 px-3 py-2 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-200 dark:text-slate-900"
                  disabled={upload.status !== "DRAFT"}
                >
                  Approve
                </button>
              </form>

              <form action={publishBatchAction}>
                <input type="hidden" name="batchId" value={upload.id} />
                <FilterHiddenInputs
                  selectedStatus={selectedStatus}
                  selectedClassId={selectedClassId}
                  selectedSessionId={selectedSessionId}
                  selectedTermId={selectedTermId}
                />
                <button
                  className="rounded bg-emerald-600 px-3 py-2 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={upload.status !== "APPROVED"}
                >
                  Publish
                </button>
              </form>
            </div>

            {isSuperAdmin && (
              <form action={overrideBatchStatusAction} className="mt-3 grid gap-2 rounded border border-amber-300 bg-amber-50 p-3 dark:border-amber-500/40 dark:bg-amber-950/10 sm:grid-cols-[170px_1fr_auto]">
                <input type="hidden" name="batchId" value={upload.id} />
                <FilterHiddenInputs
                  selectedStatus={selectedStatus}
                  selectedClassId={selectedClassId}
                  selectedSessionId={selectedSessionId}
                  selectedTermId={selectedTermId}
                />
                <select name="targetStatus" defaultValue={upload.status} className="rounded border border-gray-300 px-3 py-2 text-xs">
                  <option value="DRAFT">Set Draft</option>
                  <option value="APPROVED">Set Approved</option>
                  <option value="PUBLISHED">Set Published</option>
                </select>
                <input
                  name="reason"
                  placeholder="Override reason (optional)"
                  className="rounded border border-gray-300 px-3 py-2 text-xs"
                />
                <button className="rounded bg-amber-700 px-3 py-2 text-xs font-semibold text-white">
                  Override
                </button>
              </form>
            )}
          </div>
        ))}

        {uploads.length === 0 && (
          <p className="text-sm text-muted-light dark:text-gray-300">No result batches found for the selected filters.</p>
        )}
      </div>
    </RoleShell>
  );
}
