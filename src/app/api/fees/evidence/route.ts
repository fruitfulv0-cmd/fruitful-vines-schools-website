import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth/rbac";
import { feeEvidenceCreateSchema } from "@/lib/validation/schemas";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/portal/audit";
import { notifyUsers } from "@/lib/portal/notifications";

function makeReference() {
  const stamp = new Date().toISOString().slice(0, 10).replaceAll("-", "");
  const suffix = crypto.randomUUID().slice(0, 8).toUpperCase();
  return `FE-${stamp}-${suffix}`;
}

async function canActorUploadForStudent(params: {
  actorRole: string;
  actorUserId: string;
  studentProfileId: string;
}) {
  if (params.actorRole === "student") {
    const student = await prisma.studentProfile.findUnique({
      where: { userId: params.actorUserId },
      select: { id: true },
    });
    return student?.id === params.studentProfileId;
  }

  if (params.actorRole === "parent") {
    const parent = await prisma.parentProfile.findUnique({
      where: { userId: params.actorUserId },
      select: { id: true },
    });
    if (!parent) return false;
    const link = await prisma.parentStudentLink.findFirst({
      where: {
        parentProfileId: parent.id,
        studentProfileId: params.studentProfileId,
      },
      select: { id: true },
    });
    return !!link;
  }

  return false;
}

export async function POST(req: NextRequest) {
  const session = await requireAuth(["student", "parent"]).catch(() => null);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = feeEvidenceCreateSchema.safeParse({
      ...body,
      sizeBytes: Number(body?.sizeBytes),
    });
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid evidence payload." }, { status: 400 });
    }

    const isAllowed = await canActorUploadForStudent({
      actorRole: session.user.role,
      actorUserId: session.user.id,
      studentProfileId: parsed.data.studentProfileId,
    });
    if (!isAllowed) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const [term, student] = await Promise.all([
      prisma.term.findUnique({
        where: { id: parsed.data.termId },
        select: { id: true, sessionId: true, name: true },
      }),
      prisma.studentProfile.findUnique({
        where: { id: parsed.data.studentProfileId },
        select: { id: true, fullName: true, userId: true },
      }),
    ]);

    if (!term || term.sessionId !== parsed.data.sessionId || !student) {
      return NextResponse.json({ error: "Invalid term/session/student selection." }, { status: 400 });
    }

    const reference = makeReference();
    const created = await prisma.feeEvidence.create({
      data: {
        reference,
        studentProfileId: parsed.data.studentProfileId,
        uploaderUserId: session.user.id,
        termId: parsed.data.termId,
        sessionId: parsed.data.sessionId,
        category: parsed.data.category,
        r2Key: parsed.data.r2Key,
        fileName: parsed.data.fileName,
        mimeType: parsed.data.mimeType,
        sizeBytes: parsed.data.sizeBytes,
        paymentDate: parsed.data.paymentDate ? new Date(parsed.data.paymentDate) : null,
        paymentChannel: parsed.data.paymentChannel?.trim() || null,
        comment: parsed.data.comment?.trim() || null,
        status: "PENDING",
      },
      select: { id: true, reference: true, status: true, createdAt: true },
    });

    const reviewers = await prisma.user.findMany({
      where: { role: { in: ["admin", "super_admin"] }, isActive: true },
      select: { id: true },
    });
    await notifyUsers({
      recipientUserIds: reviewers.map((row) => row.id),
      title: "New fee evidence uploaded",
      body: `${student.fullName} uploaded fee evidence ${created.reference}.`,
      link: "/portal/admin/fees",
      kind: "fee",
      metadataJson: { feeEvidenceId: created.id, studentProfileId: student.id },
    });

    await logAudit({
      actorUserId: session.user.id,
      action: "UPLOAD_FEE_EVIDENCE",
      metadataJson: {
        feeEvidenceId: created.id,
        reference: created.reference,
        studentProfileId: student.id,
        termId: parsed.data.termId,
        sessionId: parsed.data.sessionId,
        category: parsed.data.category,
      },
    });

    return NextResponse.json({
      id: created.id,
      reference: created.reference,
      status: created.status,
      createdAt: created.createdAt,
    });
  } catch (error) {
    console.error("[fees/evidence] create failed", error);
    return NextResponse.json({ error: "Failed to submit fee evidence." }, { status: 400 });
  }
}
