import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const role = session.user.role;
  if (!role) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const classId = req.nextUrl.searchParams.get("classId");
  const subjectId = req.nextUrl.searchParams.get("subjectId");
  if (!classId) {
    return NextResponse.json({ error: "classId is required" }, { status: 400 });
  }
  if (!subjectId) {
    return NextResponse.json({ error: "subjectId is required" }, { status: 400 });
  }

  if (role === "teacher") {
    const teacher = await prisma.teacherProfile.findUnique({
      where: { userId: session.user.id },
      select: { id: true },
    });
    if (!teacher) {
      return NextResponse.json({ error: "Teacher profile not found" }, { status: 403 });
    }
    const assignment = await prisma.teacherClassAssignment.findFirst({
      where: { teacherProfileId: teacher.id, classId, subjectId },
      select: { id: true },
    });
    if (!assignment) {
      return NextResponse.json({ error: "You are not assigned to this class" }, { status: 403 });
    }
  } else if (!["admin", "super_admin", "hod"].includes(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const students = await prisma.studentProfile.findMany({
    where: { classId },
    orderBy: { fullName: "asc" },
    select: {
      admissionNumber: true,
      fullName: true,
    },
  });

  const csvRows = ["admissionNumber,studentName,firstTest,midTermTest,project,examScore"];
  for (const student of students) {
    const safeName = student.fullName.replaceAll('"', '""');
    csvRows.push(`${student.admissionNumber},"${safeName}",,,,`);
  }

  const csv = `${csvRows.join("\n")}\n`;

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="results-template-${classId}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
