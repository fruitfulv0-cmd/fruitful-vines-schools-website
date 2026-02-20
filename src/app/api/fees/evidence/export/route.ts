import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/portal/audit";

const querySchema = z.object({
  status: z.enum(["PENDING", "APPROVED", "REJECTED", "FINAL_CLEAR"]).optional(),
  classId: z.string().uuid().optional(),
  studentId: z.string().uuid().optional(),
  sessionId: z.string().uuid().optional(),
  termId: z.string().uuid().optional(),
  category: z.enum(["TUITION", "PTA", "EXAM", "OTHER"]).optional(),
});

function toCsv(value: string | number | null | undefined) {
  const text = String(value ?? "");
  if (text.includes(",") || text.includes('"') || text.includes("\n")) {
    return `"${text.replaceAll('"', '""')}"`;
  }
  return text;
}

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.role) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!["admin", "super_admin"].includes(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const parsed = querySchema.safeParse({
    status: req.nextUrl.searchParams.get("status") || undefined,
    classId: req.nextUrl.searchParams.get("classId") || undefined,
    studentId: req.nextUrl.searchParams.get("studentId") || undefined,
    sessionId: req.nextUrl.searchParams.get("sessionId") || undefined,
    termId: req.nextUrl.searchParams.get("termId") || undefined,
    category: req.nextUrl.searchParams.get("category") || undefined,
  });
  if (!parsed.success) return NextResponse.json({ error: "Invalid filters" }, { status: 400 });

  const rows = await prisma.feeEvidence.findMany({
    where: {
      ...(parsed.data.status ? { status: parsed.data.status } : {}),
      ...(parsed.data.studentId ? { studentProfileId: parsed.data.studentId } : {}),
      ...(parsed.data.sessionId ? { sessionId: parsed.data.sessionId } : {}),
      ...(parsed.data.termId ? { termId: parsed.data.termId } : {}),
      ...(parsed.data.category ? { category: parsed.data.category } : {}),
      ...(parsed.data.classId ? { studentProfile: { classId: parsed.data.classId } } : {}),
    },
    orderBy: { createdAt: "desc" },
    include: {
      studentProfile: {
        select: {
          fullName: true,
          admissionNumber: true,
          classRoom: { select: { name: true } },
        },
      },
      session: { select: { name: true } },
      term: { select: { name: true } },
      uploader: { select: { firstName: true, lastName: true, email: true } },
      reviewer: { select: { firstName: true, lastName: true, email: true } },
    },
  });

  const csvRows = [
    [
      "reference",
      "status",
      "category",
      "studentName",
      "admissionNumber",
      "class",
      "session",
      "term",
      "paymentDate",
      "paymentChannel",
      "uploader",
      "reviewer",
      "adminComments",
      "createdAt",
      "reviewedAt",
    ].join(","),
    ...rows.map((row) =>
      [
        row.reference,
        row.status,
        row.category,
        row.studentProfile.fullName,
        row.studentProfile.admissionNumber,
        row.studentProfile.classRoom?.name ?? "",
        row.session.name,
        row.term.name,
        row.paymentDate?.toISOString().slice(0, 10) ?? "",
        row.paymentChannel ?? "",
        `${row.uploader.firstName} ${row.uploader.lastName} <${row.uploader.email}>`,
        row.reviewer ? `${row.reviewer.firstName} ${row.reviewer.lastName} <${row.reviewer.email}>` : "",
        row.adminComments ?? "",
        row.createdAt.toISOString(),
        row.reviewedAt?.toISOString() ?? "",
      ]
        .map((cell) => toCsv(cell))
        .join(",")
    ),
  ];

  await logAudit({
    actorUserId: session.user.id,
    action: "EXPORT_FEE_EVIDENCE_CSV",
    metadataJson: { filters: parsed.data, rowCount: rows.length },
  });

  const stamp = new Date().toISOString().replaceAll(":", "-");
  return new NextResponse(`${csvRows.join("\n")}\n`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename=\"fee-evidence-${stamp}.csv\"`,
      "Cache-Control": "no-store",
    },
  });
}
