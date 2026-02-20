import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth/config";
import { getDownloadUrl } from "@/lib/storage/r2";
import { prisma } from "@/lib/prisma";

const paramSchema = z.object({
  fileId: z.string().uuid(),
});

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ fileId: string }> }
) {
  const session = await auth();
  if (!session?.user?.role) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = paramSchema.safeParse(await params);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid file id" }, { status: 400 });
  }

  const file = await prisma.fileRecord.findUnique({
    where: { id: parsed.data.fileId },
  });
  if (!file) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const role = session.user.role;
  let allowed = ["admin", "super_admin", "hod"].includes(role);

  if (!allowed && file.uploadedBy && file.uploadedBy === session.user.id) {
    allowed = true;
  }

  if (!allowed && role === "student") {
    const student = await prisma.studentProfile.findUnique({
      where: { userId: session.user.id },
      select: { id: true },
    });
    if (student && file.entityId === student.id && ["student_profile_document", "birth_certificate"].includes(file.entityType ?? "")) {
      allowed = true;
    }
  }

  if (!allowed && role === "parent") {
    const parent = await prisma.parentProfile.findUnique({
      where: { userId: session.user.id },
      include: { children: { select: { studentProfileId: true } } },
    });
    const linkedStudentIds = parent?.children.map((row) => row.studentProfileId) ?? [];
    if (
      file.entityId &&
      linkedStudentIds.includes(file.entityId) &&
      ["student_profile_document", "birth_certificate"].includes(file.entityType ?? "")
    ) {
      allowed = true;
    }
  }

  if (!allowed && role === "teacher") {
    const teacher = await prisma.teacherProfile.findUnique({
      where: { userId: session.user.id },
      select: { id: true },
    });
    if (teacher && file.entityId === teacher.id && file.entityType === "teacher_lesson_plan") {
      allowed = true;
    }
  }

  if (!allowed) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const signedUrl = await getDownloadUrl(file.r2Key);
  return NextResponse.redirect(signedUrl);
}
