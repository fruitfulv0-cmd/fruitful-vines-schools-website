import { prisma } from "@/lib/prisma";
import type { Role } from "@/lib/auth/rbac";

type GradeBand = {
  grade: string;
  remark: string;
  minScore: number;
  maxScore: number;
};

const DEFAULT_GRADE_SCALE: GradeBand[] = [
  { grade: "A", remark: "Excellent", minScore: 70, maxScore: 100 },
  { grade: "B", remark: "Very Good", minScore: 60, maxScore: 69.99 },
  { grade: "C", remark: "Credit", minScore: 50, maxScore: 59.99 },
  { grade: "D", remark: "Pass", minScore: 45, maxScore: 49.99 },
  { grade: "E", remark: "Fair", minScore: 40, maxScore: 44.99 },
  { grade: "F", remark: "Fail", minScore: 0, maxScore: 39.99 },
];

let gradeScaleCache: { expiresAt: number; value: GradeBand[] } | null = null;

function toNumber(value: unknown): number {
  if (value === null || value === undefined) return 0;
  const num = Number(value);
  return Number.isFinite(num) ? num : 0;
}

export function calculateResultTotal(input: {
  score?: unknown;
  firstTest?: unknown;
  midTermTest?: unknown;
  project?: unknown;
  examScore?: unknown;
}) {
  const firstTest = toNumber(input.firstTest);
  const midTermTest = toNumber(input.midTermTest);
  const project = toNumber(input.project);
  const examScore = toNumber(input.examScore);

  const hasBreakdown =
    input.firstTest !== null && input.firstTest !== undefined ||
    input.midTermTest !== null && input.midTermTest !== undefined ||
    input.project !== null && input.project !== undefined ||
    input.examScore !== null && input.examScore !== undefined;

  if (hasBreakdown) {
    return firstTest + midTermTest + project + examScore;
  }

  return toNumber(input.score);
}

export function summarizeScores(scores: number[]) {
  if (scores.length === 0) return { total: 0, average: 0 };
  const total = scores.reduce((sum, n) => sum + n, 0);
  return { total, average: total / scores.length };
}

async function getHodClassIds(userId: string) {
  const department = await prisma.department.findFirst({
    where: { hodUserId: userId },
    include: { classes: { select: { id: true } } },
  });
  if (!department) return [];
  return department.classes.map((row) => row.id);
}

export async function getGradeScale() {
  const now = Date.now();
  if (gradeScaleCache && gradeScaleCache.expiresAt > now) {
    return gradeScaleCache.value;
  }

  const rows = await prisma.gradeScale.findMany({
    orderBy: { minScore: "desc" },
    select: { grade: true, remark: true, minScore: true, maxScore: true },
  });

  const value =
    rows.length > 0
      ? rows.map((row) => ({
          grade: row.grade,
          remark: row.remark,
          minScore: Number(row.minScore),
          maxScore: Number(row.maxScore),
        }))
      : DEFAULT_GRADE_SCALE;

  gradeScaleCache = {
    value,
    expiresAt: now + 60_000,
  };

  return value;
}

export function resolveGrade(params: { score: number; scale: GradeBand[] }) {
  const band = params.scale.find((row) => params.score >= row.minScore && params.score <= row.maxScore);
  if (band) return { grade: band.grade, remark: band.remark };
  return { grade: "F", remark: "Fail" };
}

export async function getStudentProfileByUser(userId: string) {
  return prisma.studentProfile.findUnique({ where: { userId } });
}

export async function getParentProfileByUser(userId: string) {
  return prisma.parentProfile.findUnique({ where: { userId } });
}

export async function getActiveAcademicContext() {
  const [session, term] = await Promise.all([
    prisma.academicSession.findFirst({
      where: { isArchived: false, isActive: true },
      orderBy: { startDate: "desc" },
    }),
    prisma.term.findFirst({
      where: { isArchived: false, isActive: true },
      orderBy: { startDate: "desc" },
    }),
  ]);

  if (session && term && term.sessionId === session.id) {
    return { session, term };
  }

  const fallbackSession = session
    ? session
    : await prisma.academicSession.findFirst({
        where: { isArchived: false },
        orderBy: { startDate: "desc" },
      });
  const fallbackTerm = fallbackSession
    ? await prisma.term.findFirst({
        where: { isArchived: false, sessionId: fallbackSession.id },
        orderBy: { startDate: "desc" },
      })
    : await prisma.term.findFirst({
        where: { isArchived: false },
        orderBy: { startDate: "desc" },
      });

  return { session: fallbackSession, term: fallbackTerm };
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

  const gradeScale = await getGradeScale();
  const computedRows = rows.map((row) => {
    const totalScore = calculateResultTotal(row);
    const grade = resolveGrade({ score: totalScore, scale: gradeScale });
    return {
      ...row,
      totalScore,
      grade: grade.grade,
      remark: grade.remark,
    };
  });

  const summary = summarizeScores(computedRows.map((row) => row.totalScore));

  return {
    rows: computedRows,
    summary,
  };
}
