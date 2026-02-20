import { prisma } from "@/lib/prisma";
import type { Role } from "@/lib/auth/rbac";

async function getHodClassIds(userId: string) {
  const department = await prisma.department.findFirst({
    where: { hodUserId: userId },
    include: { classes: { select: { id: true } } },
  });
  if (!department) return [];
  return department.classes.map((row) => row.id);
}

export async function getStudentProfileByUser(userId: string) {
  return prisma.studentProfile.findUnique({ where: { userId } });
}

export async function getParentProfileByUser(userId: string) {
  return prisma.parentProfile.findUnique({ where: { userId } });
}

export async function canAccessStudentResults(params: {
  role: Role;
  userId: string;
  studentProfileId: string;
}) {
  if (params.role === "admin" || params.role === "super_admin") return true;

  if (params.role === "hod") {
    const [classIds, student] = await Promise.all([
      getHodClassIds(params.userId),
      prisma.studentProfile.findUnique({
        where: { id: params.studentProfileId },
        select: { classId: true },
      }),
    ]);
    if (!student?.classId) return false;
    return classIds.includes(student.classId);
  }

  if (params.role === "student") {
    const student = await prisma.studentProfile.findUnique({ where: { userId: params.userId } });
    return student?.id === params.studentProfileId;
  }

  if (params.role === "parent") {
    const parent = await prisma.parentProfile.findUnique({ where: { userId: params.userId } });
    if (!parent) return false;
    const link = await prisma.parentStudentLink.findFirst({
      where: { parentProfileId: parent.id, studentProfileId: params.studentProfileId },
    });
    return !!link;
  }

  if (params.role === "teacher") {
    const teacher = await prisma.teacherProfile.findUnique({
      where: { userId: params.userId },
      select: { id: true },
    });
    if (!teacher) return false;

    const student = await prisma.studentProfile.findUnique({
      where: { id: params.studentProfileId },
      select: { classId: true },
    });
    if (!student?.classId) return false;

    const assignment = await prisma.teacherClassAssignment.findFirst({
      where: {
        teacherProfileId: teacher.id,
        classId: student.classId,
      },
      select: { id: true },
    });

    return !!assignment;
  }

  return false;
}

export function summarizeScores(scores: number[]) {
  if (scores.length === 0) return { total: 0, average: 0 };
  const total = scores.reduce((sum, n) => sum + n, 0);
  return { total, average: total / scores.length };
}

export async function getAccessibleStudentIdsForUser(role: Role, userId: string): Promise<string[]> {
  if (role === "admin" || role === "super_admin") {
    const students = await prisma.studentProfile.findMany({ select: { id: true } });
    return students.map((student) => student.id);
  }

  if (role === "hod") {
    const classIds = await getHodClassIds(userId);
    if (classIds.length === 0) return [];
    const students = await prisma.studentProfile.findMany({
      where: { classId: { in: classIds } },
      select: { id: true },
    });
    return students.map((student) => student.id);
  }

  if (role === "student") {
    const student = await prisma.studentProfile.findUnique({
      where: { userId },
      select: { id: true },
    });
    return student ? [student.id] : [];
  }

  if (role === "parent") {
    const parent = await prisma.parentProfile.findUnique({
      where: { userId },
      select: { id: true },
    });
    if (!parent) return [];
    const links = await prisma.parentStudentLink.findMany({
      where: { parentProfileId: parent.id },
      select: { studentProfileId: true },
    });
    return links.map((link) => link.studentProfileId);
  }

  return [];
}

export async function getResultsForStudent(params: {
  studentProfileId: string;
  sessionId?: string;
  termId?: string;
  includeUnpublished?: boolean;
}) {
  const where: {
    studentProfileId: string;
    sessionId?: string;
    termId?: string;
    OR?: Array<{ batchUploadId: null } | { batchUpload: { status: "PUBLISHED" } }>;
  } = { studentProfileId: params.studentProfileId };

  if (params.sessionId) where.sessionId = params.sessionId;
  if (params.termId) where.termId = params.termId;
  if (!params.includeUnpublished) {
    where.OR = [{ batchUploadId: null }, { batchUpload: { status: "PUBLISHED" } }];
  }

  const rows = await prisma.result.findMany({
    where,
    include: {
      subject: true,
      classRoom: true,
      term: true,
      session: true,
      studentProfile: true,
    },
    orderBy: [{ subject: { name: "asc" } }],
  });

  const scores = rows.map((row) => Number(row.score));
  const summary = summarizeScores(scores);

  return {
    rows,
    summary,
  };
}
