import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import RoleShell from "@/components/portal/RoleShell";
import { requireAuth } from "@/lib/auth/rbac";
import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/portal/messaging";
import { logAudit } from "@/lib/portal/audit";

function buildRedirect(params: { ok?: string; error?: string; status?: string }) {
  const query = new URLSearchParams();
  if (params.ok) query.set("ok", params.ok);
  if (params.error) query.set("error", params.error);
  if (params.status) query.set("status", params.status);
  const text = query.toString();
  return `/portal/admin/registrations${text ? `?${text}` : ""}`;
}

function generateTemporaryPassword() {
  const seed = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `FVS-${seed}9a`;
}

async function approveRegistrationAction(formData: FormData) {
  "use server";
  const session = await requireAuth(["admin", "super_admin"]);
  const registrationId = String(formData.get("registrationId") ?? "");
  const assignedRole = String(formData.get("assignedRole") ?? "");
  const admissionNumber = String(formData.get("admissionNumber") ?? "").trim();
  const classId = String(formData.get("classId") ?? "").trim();
  const reviewComment = String(formData.get("reviewComment") ?? "").trim();

  if (!registrationId) redirect(buildRedirect({ error: "Invalid registration request." }));
  if (!["student", "teacher", "parent"].includes(assignedRole)) {
    redirect(buildRedirect({ error: "Assigned role must be student, teacher, or parent." }));
  }
  const approvedRole = assignedRole as "student" | "teacher" | "parent";

  const request = await prisma.registrationRequest.findUnique({
    where: { id: registrationId },
  });
  if (!request || request.status !== "PENDING") {
    redirect(buildRedirect({ error: "Only pending requests can be approved." }));
  }

  const existingUser = await prisma.user.findUnique({
    where: { email: request.email.toLowerCase() },
    select: { id: true },
  });
  if (existingUser) {
    redirect(buildRedirect({ error: "A user already exists with this email." }));
  }

  if (assignedRole === "student" && !admissionNumber) {
    redirect(buildRedirect({ error: "Admission number is required for student approval." }));
  }
  if (assignedRole === "parent" && !request.wardName && !request.wardAdmissionNumber) {
    redirect(buildRedirect({ error: "Parent approvals require ward details on the signup request." }));
  }

  const tempPassword = generateTemporaryPassword();
  const passwordHash = await bcrypt.hash(tempPassword, 12);

  const user = await prisma.$transaction(async (tx) => {
    const createdUser = await tx.user.create({
      data: {
        email: request.email.toLowerCase(),
        passwordHash,
        role: approvedRole,
        firstName: request.firstName,
        lastName: request.lastName,
        phone: request.phone,
        isActive: true,
        mustChangePassword: true,
      },
    });

    if (approvedRole === "student") {
      await tx.studentProfile.create({
        data: {
          userId: createdUser.id,
          fullName: `${request.firstName} ${request.lastName}`,
          admissionNumber,
          classId: classId || null,
        },
      });
    } else if (approvedRole === "teacher") {
      await tx.teacherProfile.create({
        data: {
          userId: createdUser.id,
          fullName: `${request.firstName} ${request.lastName}`,
        },
      });
    } else if (approvedRole === "parent") {
      const parentProfile = await tx.parentProfile.create({
        data: {
          userId: createdUser.id,
          fullName: `${request.firstName} ${request.lastName}`,
        },
      });
      if (request.wardAdmissionNumber) {
        const ward = await tx.studentProfile.findUnique({
          where: { admissionNumber: request.wardAdmissionNumber },
          select: { id: true },
        });
        if (ward) {
          await tx.parentStudentLink.upsert({
            where: {
              parentProfileId_studentProfileId: {
                parentProfileId: parentProfile.id,
                studentProfileId: ward.id,
              },
            },
            update: {},
            create: {
              parentProfileId: parentProfile.id,
              studentProfileId: ward.id,
            },
          });
        }
      }
    }

    await tx.registrationRequest.update({
      where: { id: request.id },
      data: {
        status: "APPROVED",
        assignedRole: approvedRole,
        reviewedByUserId: session.user.id,
        approvedUserId: createdUser.id,
        reviewComment: reviewComment || null,
        reviewedAt: new Date(),
      },
    });

    return createdUser;
  });

  await sendEmail({
    to: request.email,
    subject: "Portal Registration Approved",
    text: `Your registration was approved.\n\nLogin: ${request.email}\nTemporary Password: ${tempPassword}\n\nYou must change this password on first login.`,
  });

  await logAudit({
    actorUserId: session.user.id,
    action: "APPROVE_REGISTRATION_REQUEST",
    metadataJson: { registrationId: request.id, assignedRole: approvedRole, userId: user.id },
  });

  redirect(buildRedirect({ ok: "Registration approved and credentials sent." }));
}

async function rejectRegistrationAction(formData: FormData) {
  "use server";
  const session = await requireAuth(["admin", "super_admin"]);
  const registrationId = String(formData.get("registrationId") ?? "");
  const reviewComment = String(formData.get("reviewComment") ?? "").trim();
  if (!registrationId) redirect(buildRedirect({ error: "Invalid registration request." }));

  const request = await prisma.registrationRequest.findUnique({
    where: { id: registrationId },
  });
  if (!request || request.status !== "PENDING") {
    redirect(buildRedirect({ error: "Only pending requests can be rejected." }));
  }

  await prisma.registrationRequest.update({
    where: { id: registrationId },
    data: {
      status: "REJECTED",
      reviewedByUserId: session.user.id,
      reviewComment: reviewComment || null,
      reviewedAt: new Date(),
    },
  });

  await sendEmail({
    to: request.email,
    subject: "Portal Registration Update",
    text: `Your registration request was reviewed and not approved at this time.${reviewComment ? `\n\nComment: ${reviewComment}` : ""}`,
  });

  await logAudit({
    actorUserId: session.user.id,
    action: "REJECT_REGISTRATION_REQUEST",
    metadataJson: { registrationId },
  });

  redirect(buildRedirect({ ok: "Registration request rejected." }));
}

interface Props {
  searchParams: Promise<{
    status?: string;
    ok?: string;
    error?: string;
  }>;
}

export default async function AdminRegistrationsPage({ searchParams }: Props) {
  const session = await requireAuth(["admin", "super_admin"]);
  const filters = await searchParams;
  const selectedStatus = ["PENDING", "APPROVED", "REJECTED"].includes(filters.status ?? "") ? filters.status! : "";

  const [requests, classes] = await Promise.all([
    prisma.registrationRequest.findMany({
      where: selectedStatus ? { status: selectedStatus as "PENDING" | "APPROVED" | "REJECTED" } : undefined,
      orderBy: { createdAt: "desc" },
      take: 120,
    }),
    prisma.classroom.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  return (
    <RoleShell role={session.user.role} title="Signup Requests">
      {filters.ok && (
        <p className="rounded border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-950/20 dark:text-emerald-300">
          {filters.ok}
        </p>
      )}
      {filters.error && (
        <p className="mt-2 rounded border border-rose-300 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-500/40 dark:bg-rose-950/20 dark:text-rose-300">
          {filters.error}
        </p>
      )}

      <form method="GET" className="mt-4 flex items-center gap-2 text-sm">
        <select name="status" defaultValue={selectedStatus} className="rounded border border-gray-300 px-3 py-2">
          <option value="">All statuses</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
        </select>
        <button className="rounded bg-navy px-3 py-2 font-semibold text-white">Apply Filter</button>
      </form>

      <div className="mt-4 space-y-3">
        {requests.map((request) => (
          <article key={request.id} className="rounded-xl border border-gray-200 p-4 dark:border-white/15">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold text-navy dark:text-white">
                {request.firstName} {request.lastName} · {request.email}
              </p>
              <span className="rounded bg-gray-100 px-2 py-1 text-xs font-semibold text-gray-700 dark:bg-white/10 dark:text-gray-200">
                {request.status}
              </span>
            </div>
            <p className="mt-1 text-xs text-gray-500">
              Submitted: {new Date(request.createdAt).toLocaleString()}
            </p>
            <p className="mt-2 text-sm text-muted-light dark:text-gray-300">
              Ward: {request.wardName ?? "-"} · Admission No: {request.wardAdmissionNumber ?? "-"} · Class: {request.wardClass ?? "-"}
            </p>
            {request.notes && <p className="mt-1 text-sm text-muted-light dark:text-gray-300">Note: {request.notes}</p>}

            {request.status === "PENDING" && (
              <div className="mt-3 grid gap-3 lg:grid-cols-2">
                <form action={approveRegistrationAction} className="rounded border border-emerald-300 bg-emerald-50 p-3 dark:border-emerald-500/40 dark:bg-emerald-950/20">
                  <input type="hidden" name="registrationId" value={request.id} />
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700 dark:text-emerald-300">Approve</p>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    <select name="assignedRole" defaultValue="student" className="rounded border border-gray-300 px-2 py-1 text-xs">
                      <option value="student">student</option>
                      <option value="teacher">teacher</option>
                      <option value="parent">parent</option>
                    </select>
                    <input name="admissionNumber" placeholder="Admission no (student only)" className="rounded border border-gray-300 px-2 py-1 text-xs" />
                    <select name="classId" className="rounded border border-gray-300 px-2 py-1 text-xs">
                      <option value="">Assign class (optional)</option>
                      {classes.map((row) => (
                        <option key={row.id} value={row.id}>
                          {row.name}
                        </option>
                      ))}
                    </select>
                    <input name="reviewComment" placeholder="Comment (optional)" className="rounded border border-gray-300 px-2 py-1 text-xs" />
                  </div>
                  <button className="mt-2 rounded bg-emerald-700 px-3 py-1 text-xs font-semibold text-white">Approve + Send Credentials</button>
                </form>

                <form action={rejectRegistrationAction} className="rounded border border-rose-300 bg-rose-50 p-3 dark:border-rose-500/40 dark:bg-rose-950/20">
                  <input type="hidden" name="registrationId" value={request.id} />
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-rose-700 dark:text-rose-300">Reject</p>
                  <textarea name="reviewComment" rows={3} placeholder="Reason (optional but recommended)" className="mt-2 w-full rounded border border-gray-300 px-2 py-1 text-xs" />
                  <button className="mt-2 rounded bg-rose-700 px-3 py-1 text-xs font-semibold text-white">Reject Request</button>
                </form>
              </div>
            )}
          </article>
        ))}

        {requests.length === 0 && (
          <p className="text-sm text-muted-light dark:text-gray-300">No registration requests found.</p>
        )}
      </div>
    </RoleShell>
  );
}
