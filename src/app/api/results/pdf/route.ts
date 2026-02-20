import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/config";
import { logAudit } from "@/lib/portal/audit";
import { canAccessStudentResults, getResultsForStudent } from "@/lib/portal/results";
import { prisma } from "@/lib/prisma";
import { generateResultPdf } from "@/lib/pdf/results-pdf";

const querySchema = z.object({
  studentId: z.string().uuid(),
  sessionId: z.string().uuid(),
  termId: z.string().uuid(),
});

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const role = session.user.role;
  if (!role) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = querySchema.safeParse({
    studentId: req.nextUrl.searchParams.get("studentId"),
    sessionId: req.nextUrl.searchParams.get("sessionId"),
    termId: req.nextUrl.searchParams.get("termId"),
  });
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid query parameters" }, { status: 400 });
  }

  const { studentId, sessionId, termId } = parsed.data;
  const isAllowed = await canAccessStudentResults({
    role,
    userId: session.user.id,
    studentProfileId: studentId,
  });
  if (!isAllowed && role !== "admin" && role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const student = await prisma.studentProfile.findUnique({
    where: { id: studentId },
    include: { classRoom: true },
  });
  if (!student) {
    return NextResponse.json({ error: "Student not found" }, { status: 404 });
  }

  const [academicSession, term] = await Promise.all([
    prisma.academicSession.findUnique({ where: { id: sessionId } }),
    prisma.term.findUnique({ where: { id: termId } }),
  ]);
  if (!academicSession || !term) {
    return NextResponse.json({ error: "Session/term not found" }, { status: 404 });
  }

  const { rows } = await getResultsForStudent({
    studentProfileId: studentId,
    sessionId,
    termId,
    includeUnpublished: role !== "student" && role !== "parent",
  });
  if (rows.length === 0) {
    return NextResponse.json({ error: "No results found for this filter" }, { status: 404 });
  }

  const pdf = await generateResultPdf({
    schoolName: process.env.SCHOOL_NAME ?? "Fruitful Vines Schools",
    studentName: student.fullName,
    className: student.classRoom?.name ?? "Unassigned Class",
    sessionName: academicSession.name,
    termName: term.name,
    generatedAt: new Date(),
    rows: rows.map((row) => ({
      subject: row.subject.name,
      firstTest: row.firstTest !== null ? Number(row.firstTest) : null,
      midTermTest: row.midTermTest !== null ? Number(row.midTermTest) : null,
      project: row.project !== null ? Number(row.project) : null,
      examScore: row.examScore !== null ? Number(row.examScore) : null,
      score: row.totalScore,
      grade: row.grade,
      remark: row.remark,
    })),
  });

  await logAudit({
    actorUserId: session.user.id,
    action: "GENERATE_PDF",
    metadataJson: {
      studentProfileId: studentId,
      sessionId,
      termId,
      rowCount: rows.length,
    },
  });

  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="result-slip-${student.admissionNumber}-${term.name.replaceAll(" ", "-")}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
