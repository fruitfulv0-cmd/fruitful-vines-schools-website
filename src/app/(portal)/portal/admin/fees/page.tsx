import Link from "next/link";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { FeeEvidenceStatus, Prisma } from "@prisma/client";
import RoleShell from "@/components/portal/RoleShell";
import { requireAuth } from "@/lib/auth/rbac";
import { logAudit } from "@/lib/portal/audit";
import { notifyUsers } from "@/lib/portal/notifications";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const evidenceIdSchema = z.string().uuid();
const evidenceIdsSchema = z.array(z.string().uuid()).min(1);
const statusSchema = z.enum(["PENDING", "APPROVED", "REJECTED", "FINAL_CLEAR"]);
const categorySchema = z.enum(["TUITION", "PTA", "EXAM", "OTHER"]);

function getFilterValue(formData: FormData, key: string) {
  const value = String(formData.get(key) ?? "").trim();
  return value || undefined;
}

function extractFilters(formData: FormData) {
  return {
    status: getFilterValue(formData, "statusFilter"),
    classId: getFilterValue(formData, "classIdFilter"),
    studentId: getFilterValue(formData, "studentIdFilter"),
    sessionId: getFilterValue(formData, "sessionIdFilter"),
    termId: getFilterValue(formData, "termIdFilter"),
    category: getFilterValue(formData, "categoryFilter"),
  };
}

function buildRedirect(params: {
  status?: string;
  classId?: string;
  studentId?: string;
  sessionId?: string;
  termId?: string;
  category?: string;
  ok?: string;
  error?: string;
}) {
  const query = new URLSearchParams();
  if (params.status) query.set("status", params.status);
  if (params.classId) query.set("classId", params.classId);
  if (params.studentId) query.set("studentId", params.studentId);
  if (params.sessionId) query.set("sessionId", params.sessionId);
  if (params.termId) query.set("termId", params.termId);
  if (params.category) query.set("category", params.category);
  if (params.ok) query.set("ok", params.ok);
  if (params.error) query.set("error", params.error);
  return `/portal/admin/fees${query.toString() ? `?${query.toString()}` : ""}`;
}

function FilterHiddenInputs(props: {
  selectedStatus: string;
  selectedClassId: string;
  selectedStudentId: string;
  selectedSessionId: string;
  selectedTermId: string;
  selectedCategory: string;
}) {
  return (
    <>
      <input type="hidden" name="statusFilter" value={props.selectedStatus} />
      <input type="hidden" name="classIdFilter" value={props.selectedClassId} />
      <input type="hidden" name="studentIdFilter" value={props.selectedStudentId} />
      <input type="hidden" name="sessionIdFilter" value={props.selectedSessionId} />
      <input type="hidden" name="termIdFilter" value={props.selectedTermId} />
      <input type="hidden" name="categoryFilter" value={props.selectedCategory} />
    </>
  );
}

async function getRecipientUserIds(studentProfileId: string) {
  const [student, links] = await Promise.all([
    prisma.studentProfile.findUnique({
      where: { id: studentProfileId },
      select: { userId: true, fullName: true },
    }),
    prisma.parentStudentLink.findMany({
      where: { studentProfileId },
      include: { parentProfile: { select: { userId: true } } },
    }),
  ]);
  if (!student) return { userIds: [], studentName: "Student" };
  const parentUserIds = links.map((row) => row.parentProfile.userId);
  return {
    userIds: [student.userId, ...parentUserIds],
    studentName: student.fullName,
  };
}

async function setEvidenceStatus(params: {
  actorUserId: string;
  ids: string[];
  fromStatus?: FeeEvidenceStatus;
  toStatus: FeeEvidenceStatus;
  comment?: string;
  auditAction: string;
}) {
  const rows = await prisma.feeEvidence.findMany({
    where: {
      id: { in: params.ids },
      ...(params.fromStatus ? { status: params.fromStatus } : {}),
    },
    select: { id: true, reference: true, studentProfileId: true, status: true },
  });
  if (rows.length === 0) return { updated: 0 };

  const now = new Date();
  await prisma.$transaction(async (tx) => {
    for (const row of rows) {
      const updateData: Prisma.FeeEvidenceUpdateInput = {
        status: params.toStatus,
        reviewer: { connect: { id: params.actorUserId } },
        reviewedAt: now,
        adminComments: params.comment?.trim() || null,
      };
      await tx.feeEvidence.update({ where: { id: row.id }, data: updateData });
    }
  });

  for (const row of rows) {
    const recipients = await getRecipientUserIds(row.studentProfileId);
    await notifyUsers({
      recipientUserIds: recipients.userIds,
      title: `Fee evidence ${params.toStatus.toLowerCase()}`,
      body: `${recipients.studentName}'s fee evidence ${row.reference} is now ${params.toStatus}.`,
      link: "/portal/student/fees",
      kind: "fee",
      metadataJson: {
        feeEvidenceId: row.id,
        reference: row.reference,
        status: params.toStatus,
      },
    });
  }

  await logAudit({
    actorUserId: params.actorUserId,
    action: params.auditAction,
    metadataJson: {
      ids: rows.map((row) => row.id),
      references: rows.map((row) => row.reference),
      fromStatus: params.fromStatus ?? null,
      toStatus: params.toStatus,
      comment: params.comment ?? null,
    },
  });

  return { updated: rows.length };
}

async function approveEvidenceAction(formData: FormData) {
  "use server";
  const session = await requireAuth(["admin", "super_admin"]);
  const filters = extractFilters(formData);
  const evidenceId = evidenceIdSchema.safeParse(formData.get("evidenceId"));
  if (!evidenceId.success) redirect(buildRedirect({ ...filters, error: "Invalid evidence selected." }));

  const result = await setEvidenceStatus({
    actorUserId: session.user.id,
    ids: [evidenceId.data],
    fromStatus: "PENDING",
    toStatus: "APPROVED",
    comment: String(formData.get("comment") ?? ""),
    auditAction: "APPROVE_FEE_EVIDENCE",
  });

  revalidatePath("/portal/admin/fees");
  redirect(buildRedirect({ ...filters, ok: result.updated ? "Evidence approved." : "No pending evidence updated." }));
}

async function rejectEvidenceAction(formData: FormData) {
  "use server";
  const session = await requireAuth(["admin", "super_admin"]);
  const filters = extractFilters(formData);
  const evidenceId = evidenceIdSchema.safeParse(formData.get("evidenceId"));
  if (!evidenceId.success) redirect(buildRedirect({ ...filters, error: "Invalid evidence selected." }));

  const comment = String(formData.get("comment") ?? "").trim();
  if (!comment) redirect(buildRedirect({ ...filters, error: "Rejection comment is required." }));

  const result = await setEvidenceStatus({
    actorUserId: session.user.id,
    ids: [evidenceId.data],
    fromStatus: "PENDING",
    toStatus: "REJECTED",
    comment,
    auditAction: "REJECT_FEE_EVIDENCE",
  });

  revalidatePath("/portal/admin/fees");
  redirect(buildRedirect({ ...filters, ok: result.updated ? "Evidence rejected." : "No pending evidence updated." }));
}

async function bulkApproveAction(formData: FormData) {
  "use server";
  const session = await requireAuth(["admin", "super_admin"]);
  const filters = extractFilters(formData);
  const ids = evidenceIdsSchema.safeParse(
    [...new Set(formData.getAll("evidenceIds").map((value) => String(value).trim()).filter(Boolean))]
  );
  if (!ids.success) redirect(buildRedirect({ ...filters, error: "Select at least one evidence record." }));

  const result = await setEvidenceStatus({
    actorUserId: session.user.id,
    ids: ids.data,
    fromStatus: "PENDING",
    toStatus: "APPROVED",
    comment: String(formData.get("bulkComment") ?? ""),
    auditAction: "BULK_APPROVE_FEE_EVIDENCE",
  });

  revalidatePath("/portal/admin/fees");
  redirect(buildRedirect({ ...filters, ok: `Approved ${result.updated} evidence record(s).` }));
}

async function bulkRejectAction(formData: FormData) {
  "use server";
  const session = await requireAuth(["admin", "super_admin"]);
  const filters = extractFilters(formData);
  const ids = evidenceIdsSchema.safeParse(
    [...new Set(formData.getAll("evidenceIds").map((value) => String(value).trim()).filter(Boolean))]
  );
  if (!ids.success) redirect(buildRedirect({ ...filters, error: "Select at least one evidence record." }));

  const comment = String(formData.get("bulkComment") ?? "").trim();
  if (!comment) redirect(buildRedirect({ ...filters, error: "Bulk rejection comment is required." }));

  const result = await setEvidenceStatus({
    actorUserId: session.user.id,
    ids: ids.data,
    fromStatus: "PENDING",
    toStatus: "REJECTED",
    comment,
    auditAction: "BULK_REJECT_FEE_EVIDENCE",
  });

  revalidatePath("/portal/admin/fees");
  redirect(buildRedirect({ ...filters, ok: `Rejected ${result.updated} evidence record(s).` }));
}

interface Props {
  searchParams: Promise<{
    status?: string;
    classId?: string;
    studentId?: string;
    sessionId?: string;
    termId?: string;
    category?: string;
    ok?: string;
    error?: string;
  }>;
}

export default async function PortalAdminFeesPage({ searchParams }: Props) {
  const session = await requireAuth(["admin", "super_admin"]);
  const filters = await searchParams;
  const parsedStatus = statusSchema.safeParse(filters.status);
  const selectedStatus = parsedStatus.success ? parsedStatus.data : "";
  const selectedClassId = filters.classId ?? "";
  const selectedStudentId = filters.studentId ?? "";
  const selectedSessionId = filters.sessionId ?? "";
  const selectedTermId = filters.termId ?? "";
  const parsedCategory = categorySchema.safeParse(filters.category);
  const selectedCategory = parsedCategory.success ? parsedCategory.data : "";

  const where: Prisma.FeeEvidenceWhereInput = {};
  if (selectedStatus) where.status = selectedStatus as FeeEvidenceStatus;
  if (selectedClassId) where.studentProfile = { classId: selectedClassId };
  if (selectedStudentId) where.studentProfileId = selectedStudentId;
  if (selectedSessionId) where.sessionId = selectedSessionId;
  if (selectedTermId) where.termId = selectedTermId;
  if (selectedCategory) where.category = selectedCategory as Prisma.EnumFeeCategoryFilter["equals"];

  const [rows, classes, students, sessions, terms] = await Promise.all([
    prisma.feeEvidence.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        studentProfile: {
          select: {
            id: true,
            fullName: true,
            admissionNumber: true,
            classRoom: { select: { name: true } },
          },
        },
        session: { select: { name: true } },
        term: { select: { name: true } },
        uploader: { select: { firstName: true, lastName: true } },
      },
      take: 120,
    }),
    prisma.classroom.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.studentProfile.findMany({
      orderBy: { fullName: "asc" },
      select: { id: true, fullName: true, admissionNumber: true },
    }),
    prisma.academicSession.findMany({ orderBy: { startDate: "desc" }, select: { id: true, name: true } }),
    prisma.term.findMany({
      where: selectedSessionId ? { sessionId: selectedSessionId } : undefined,
      orderBy: { startDate: "desc" },
      select: { id: true, name: true },
    }),
  ]);

  const exportQuery = new URLSearchParams();
  if (selectedStatus) exportQuery.set("status", selectedStatus);
  if (selectedClassId) exportQuery.set("classId", selectedClassId);
  if (selectedStudentId) exportQuery.set("studentId", selectedStudentId);
  if (selectedSessionId) exportQuery.set("sessionId", selectedSessionId);
  if (selectedTermId) exportQuery.set("termId", selectedTermId);
  if (selectedCategory) exportQuery.set("category", selectedCategory);
  const exportHref = `/api/fees/evidence/export${exportQuery.toString() ? `?${exportQuery.toString()}` : ""}`;

  return (
    <RoleShell role={session.user.role} title="Fee Evidence Review">
      <p className="text-sm text-muted-light dark:text-gray-300">
        Review and approve fee evidence uploads. Subject registration is blocked until approval.
      </p>
      {filters.ok && <p className="mt-3 rounded border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{filters.ok}</p>}
      {filters.error && <p className="mt-3 rounded border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-700">{filters.error}</p>}

      <form method="GET" className="mt-4 grid gap-2 rounded-xl border border-gray-200 p-4 text-sm dark:border-white/15 sm:grid-cols-6">
        <select name="status" defaultValue={selectedStatus} className="rounded border border-gray-300 px-3 py-2">
          <option value="">All statuses</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
          <option value="FINAL_CLEAR">Final Clear</option>
        </select>
        <select name="classId" defaultValue={selectedClassId} className="rounded border border-gray-300 px-3 py-2">
          <option value="">All classes</option>
          {classes.map((row) => (
            <option key={row.id} value={row.id}>
              {row.name}
            </option>
          ))}
        </select>
        <select name="studentId" defaultValue={selectedStudentId} className="rounded border border-gray-300 px-3 py-2">
          <option value="">All students</option>
          {students.map((row) => (
            <option key={row.id} value={row.id}>
              {row.fullName} ({row.admissionNumber})
            </option>
          ))}
        </select>
        <select name="sessionId" defaultValue={selectedSessionId} className="rounded border border-gray-300 px-3 py-2">
          <option value="">All sessions</option>
          {sessions.map((row) => (
            <option key={row.id} value={row.id}>
              {row.name}
            </option>
          ))}
        </select>
        <select name="termId" defaultValue={selectedTermId} className="rounded border border-gray-300 px-3 py-2">
          <option value="">All terms</option>
          {terms.map((row) => (
            <option key={row.id} value={row.id}>
              {row.name}
            </option>
          ))}
        </select>
        <select name="category" defaultValue={selectedCategory} className="rounded border border-gray-300 px-3 py-2">
          <option value="">All categories</option>
          <option value="TUITION">Tuition</option>
          <option value="PTA">PTA</option>
          <option value="EXAM">Exam</option>
          <option value="OTHER">Other</option>
        </select>
        <button className="rounded bg-navy px-3 py-2 font-semibold text-white sm:col-span-1">Apply</button>
      </form>

      <form className="mt-4 rounded-xl border border-gray-200 p-4 text-sm dark:border-white/15">
        <FilterHiddenInputs
          selectedStatus={selectedStatus}
          selectedClassId={selectedClassId}
          selectedStudentId={selectedStudentId}
          selectedSessionId={selectedSessionId}
          selectedTermId={selectedTermId}
          selectedCategory={selectedCategory}
        />
        <div className="flex flex-wrap items-center gap-2">
          <input
            name="bulkComment"
            placeholder="Bulk comment (required for reject)"
            className="rounded border border-gray-300 px-3 py-2 text-xs"
          />
          <button formAction={bulkApproveAction} className="rounded bg-emerald-600 px-3 py-2 text-xs font-semibold text-white">
            Approve Selected
          </button>
          <button formAction={bulkRejectAction} className="rounded bg-rose-600 px-3 py-2 text-xs font-semibold text-white">
            Reject Selected
          </button>
          <Link href={exportHref} className="rounded bg-navy px-3 py-2 text-xs font-semibold text-white">
            Export CSV
          </Link>
        </div>

        <div className="mt-4 space-y-3">
          {rows.map((row) => (
            <div key={row.id} className="rounded border border-gray-200 p-3 dark:border-white/10">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <label className="flex items-center gap-2 text-xs">
                  <input type="checkbox" name="evidenceIds" value={row.id} className="size-4" />
                  <span className="font-semibold text-navy dark:text-white">{row.reference}</span>
                </label>
                <span className="rounded bg-gray-100 px-2 py-1 text-xs font-semibold text-gray-700 dark:bg-white/10 dark:text-gray-200">
                  {row.status}
                </span>
              </div>

              <p className="mt-1 text-xs text-gray-500">
                {row.studentProfile.fullName} ({row.studentProfile.admissionNumber}) · {row.studentProfile.classRoom?.name ?? "No class"} ·{" "}
                {row.session.name} / {row.term.name} · {row.category}
              </p>
              <p className="text-xs text-gray-500">
                Uploaded by {row.uploader.firstName} {row.uploader.lastName} · {new Date(row.createdAt).toLocaleString()}
              </p>
              <a
                href={`/api/fees/evidence/${row.id}/view`}
                target="_blank"
                rel="noreferrer"
                className="mt-1 inline-block text-xs font-semibold text-primary hover:underline"
              >
                View Evidence
              </a>
            </div>
          ))}
          {rows.length === 0 && <p className="text-sm text-muted-light dark:text-gray-300">No fee evidence found.</p>}
        </div>
      </form>

      <div className="mt-4 space-y-3">
        {rows.map((row) => (
          <div key={`single-${row.id}`} className="rounded-xl border border-gray-200 p-4 text-sm dark:border-white/10">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold text-navy dark:text-white">{row.reference} · {row.status}</p>
              <a
                href={`/api/fees/evidence/${row.id}/view`}
                target="_blank"
                rel="noreferrer"
                className="rounded bg-slate-800 px-3 py-1 text-xs font-semibold text-white dark:bg-slate-200 dark:text-slate-900"
              >
                View Evidence
              </a>
            </div>
            <p className="mt-1 text-xs text-gray-500">
              {row.studentProfile.fullName} ({row.studentProfile.admissionNumber}) · {row.studentProfile.classRoom?.name ?? "No class"} ·{" "}
              {row.session.name} / {row.term.name} · {row.category}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <form action={approveEvidenceAction} className="flex items-center gap-2">
                <input type="hidden" name="evidenceId" value={row.id} />
                <FilterHiddenInputs
                  selectedStatus={selectedStatus}
                  selectedClassId={selectedClassId}
                  selectedStudentId={selectedStudentId}
                  selectedSessionId={selectedSessionId}
                  selectedTermId={selectedTermId}
                  selectedCategory={selectedCategory}
                />
                <input
                  name="comment"
                  placeholder="Approval comment (optional)"
                  className="rounded border border-gray-300 px-2 py-1 text-xs"
                />
                <button
                  className="rounded bg-emerald-600 px-3 py-1 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={row.status !== "PENDING"}
                >
                  Approve
                </button>
              </form>

              <form action={rejectEvidenceAction} className="flex items-center gap-2">
                <input type="hidden" name="evidenceId" value={row.id} />
                <FilterHiddenInputs
                  selectedStatus={selectedStatus}
                  selectedClassId={selectedClassId}
                  selectedStudentId={selectedStudentId}
                  selectedSessionId={selectedSessionId}
                  selectedTermId={selectedTermId}
                  selectedCategory={selectedCategory}
                />
                <input
                  name="comment"
                  placeholder="Rejection reason (required)"
                  className="rounded border border-gray-300 px-2 py-1 text-xs"
                />
                <button
                  className="rounded bg-rose-600 px-3 py-1 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={row.status !== "PENDING"}
                >
                  Reject
                </button>
              </form>
            </div>
          </div>
        ))}
      </div>
    </RoleShell>
  );
}
