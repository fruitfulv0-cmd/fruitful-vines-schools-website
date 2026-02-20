import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/config";
import { logAudit } from "@/lib/portal/audit";
import { prisma } from "@/lib/prisma";

const querySchema = z.object({
  status: z.enum(["DRAFT", "APPROVED", "PUBLISHED"]).optional(),
  classId: z.string().uuid().optional(),
  sessionId: z.string().uuid().optional(),
  termId: z.string().uuid().optional(),
});

function toCsvField(value: string | number | null | undefined) {
  const text = String(value ?? "");
  if (text.includes(",") || text.includes('"') || text.includes("\n")) {
    return `"${text.replaceAll('"', '""')}"`;
  }
  return text;
}

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!session.user.role || !["admin", "super_admin"].includes(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const parsed = querySchema.safeParse({
    status: req.nextUrl.searchParams.get("status") || undefined,
    classId: req.nextUrl.searchParams.get("classId") || undefined,
    sessionId: req.nextUrl.searchParams.get("sessionId") || undefined,
    termId: req.nextUrl.searchParams.get("termId") || undefined,
  });
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid export filters." }, { status: 400 });
  }

  const where = {
    ...(parsed.data.status ? { status: parsed.data.status } : {}),
    ...(parsed.data.classId ? { classId: parsed.data.classId } : {}),
    ...(parsed.data.sessionId ? { sessionId: parsed.data.sessionId } : {}),
    ...(parsed.data.termId ? { termId: parsed.data.termId } : {}),
  };

  const rows = await prisma.resultBatchUpload.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      classRoom: { select: { name: true } },
      subject: { select: { name: true } },
      session: { select: { name: true } },
      term: { select: { name: true } },
      uploader: { select: { email: true, firstName: true, lastName: true } },
      reviewedBy: { select: { firstName: true, lastName: true } },
      publishedBy: { select: { firstName: true, lastName: true } },
      _count: { select: { results: true } },
    },
  });

  const csvRows = [
    [
      "batchId",
      "status",
      "class",
      "subject",
      "session",
      "term",
      "method",
      "resultCount",
      "uploaderEmail",
      "uploaderName",
      "reviewedBy",
      "publishedBy",
      "reviewedAt",
      "publishedAt",
      "createdAt",
      "originalFilename",
    ].join(","),
    ...rows.map((row) =>
      [
        row.id,
        row.status,
        row.classRoom.name,
        row.subject.name,
        row.session.name,
        row.term.name,
        row.method,
        row._count.results,
        row.uploader.email,
        `${row.uploader.firstName} ${row.uploader.lastName}`.trim(),
        row.reviewedBy ? `${row.reviewedBy.firstName} ${row.reviewedBy.lastName}` : "",
        row.publishedBy ? `${row.publishedBy.firstName} ${row.publishedBy.lastName}` : "",
        row.reviewedAt?.toISOString() ?? "",
        row.publishedAt?.toISOString() ?? "",
        row.createdAt.toISOString(),
        row.originalFilename,
      ]
        .map((field) => toCsvField(field))
        .join(",")
    ),
  ];

  await logAudit({
    actorUserId: session.user.id,
    action: "EXPORT_RESULT_BATCHES_CSV",
    metadataJson: { filters: parsed.data, rowCount: rows.length },
  });

  const timestamp = new Date().toISOString().replaceAll(":", "-");
  return new NextResponse(`${csvRows.join("\n")}\n`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="result-batches-${timestamp}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
