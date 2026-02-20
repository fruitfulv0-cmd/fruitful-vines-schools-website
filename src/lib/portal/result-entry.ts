import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { calculateResultTotal } from "@/lib/portal/results";

export type ResultComponentInput = {
  firstTest?: number;
  midTermTest?: number;
  project?: number;
  examScore?: number;
  isMock?: boolean;
};

export type PreparedResultInput = ResultComponentInput & {
  studentProfileId: string;
  admissionNumber: string;
};

export function parseOptionalNumber(value: FormDataEntryValue | string | undefined | null) {
  const text = String(value ?? "").trim();
  if (!text) return undefined;
  const num = Number(text);
  return Number.isFinite(num) ? num : NaN;
}

export function validateComponentScores(input: ResultComponentInput) {
  if (input.firstTest !== undefined && (input.firstTest < 0 || input.firstTest > 10)) return false;
  if (input.midTermTest !== undefined && (input.midTermTest < 0 || input.midTermTest > 10)) return false;
  if (input.project !== undefined && (input.project < 0 || input.project > 10)) return false;
  if (input.examScore !== undefined && (input.examScore < 0 || input.examScore > 70)) return false;
  return true;
}

export function hasAnyResultComponent(input: ResultComponentInput) {
  return (
    input.firstTest !== undefined ||
    input.midTermTest !== undefined ||
    input.project !== undefined ||
    input.examScore !== undefined
  );
}

export async function validateTeacherUploadContext(params: {
  userId: string;
  classId: string;
  subjectId: string;
  termId: string;
  sessionId: string;
}) {
  const teacher = await prisma.teacherProfile.findUnique({
    where: { userId: params.userId },
    select: { id: true },
  });
  if (!teacher) throw new Error("Teacher profile not found.");

  const [assignment, subject, term] = await Promise.all([
    prisma.teacherClassAssignment.findFirst({
      where: {
        teacherProfileId: teacher.id,
        classId: params.classId,
        subjectId: params.subjectId,
      },
      select: { id: true },
    }),
    prisma.subject.findUnique({
      where: { id: params.subjectId },
      select: { id: true, classId: true },
    }),
    prisma.term.findUnique({
      where: { id: params.termId },
      select: { id: true, sessionId: true },
    }),
  ]);

  if (!assignment) {
    throw new Error("Teacher is not assigned to this subject in the selected class.");
  }
  if (!subject || subject.classId !== params.classId) {
    throw new Error("Selected subject does not belong to the selected class.");
  }
  if (!term || term.sessionId !== params.sessionId) {
    throw new Error("Selected term does not belong to the selected academic session.");
  }

  const students = await prisma.studentProfile.findMany({
    where: { classId: params.classId },
    select: { id: true, admissionNumber: true, fullName: true },
  });

  return { teacher, students };
}

export async function assertSubjectRegistrations(params: {
  tx: Prisma.TransactionClient;
  students: Array<{ studentProfileId: string; admissionNumber: string }>;
  subjectId: string;
  classId: string;
  termId: string;
  sessionId: string;
}) {
  const registrationRows = await params.tx.subjectRegistration.findMany({
    where: {
      studentProfileId: { in: params.students.map((row) => row.studentProfileId) },
      classId: params.classId,
      subjectId: params.subjectId,
      termId: params.termId,
      sessionId: params.sessionId,
      status: "REGISTERED",
    },
    select: { studentProfileId: true },
  });

  const registeredSet = new Set(registrationRows.map((row) => row.studentProfileId));
  const missing = params.students.filter((row) => !registeredSet.has(row.studentProfileId));
  if (missing.length > 0) {
    throw new Error(
      `Subject registration missing for: ${missing
        .slice(0, 10)
        .map((row) => row.admissionNumber)
        .join(", ")}`
    );
  }
}

export async function upsertResultComponents(params: {
  uploaderUserId: string;
  classId: string;
  subjectId: string;
  termId: string;
  sessionId: string;
  method: "MANUAL" | "CSV";
  originalFilename: string;
  prepared: PreparedResultInput[];
}) {
  return prisma.$transaction(async (tx) => {
    await assertSubjectRegistrations({
      tx,
      students: params.prepared.map((row) => ({
        studentProfileId: row.studentProfileId,
        admissionNumber: row.admissionNumber,
      })),
      subjectId: params.subjectId,
      classId: params.classId,
      termId: params.termId,
      sessionId: params.sessionId,
    });

    const batch = await tx.resultBatchUpload.create({
      data: {
        uploaderUserId: params.uploaderUserId,
        classId: params.classId,
        subjectId: params.subjectId,
        termId: params.termId,
        sessionId: params.sessionId,
        method: params.method,
        originalFilename: params.originalFilename,
        status: "DRAFT",
      },
    });

    const existing = await tx.result.findMany({
      where: {
        studentProfileId: { in: params.prepared.map((row) => row.studentProfileId) },
        subjectId: params.subjectId,
        classId: params.classId,
        termId: params.termId,
        sessionId: params.sessionId,
      },
      select: {
        id: true,
        studentProfileId: true,
        score: true,
        firstTest: true,
        midTermTest: true,
        project: true,
        examScore: true,
      },
    });
    const existingMap = new Map(existing.map((row) => [row.studentProfileId, row]));

    for (const row of params.prepared) {
      const prior = existingMap.get(row.studentProfileId);
      const merged = {
        firstTest: row.firstTest ?? (prior?.firstTest !== null ? Number(prior?.firstTest) : undefined),
        midTermTest: row.midTermTest ?? (prior?.midTermTest !== null ? Number(prior?.midTermTest) : undefined),
        project: row.project ?? (prior?.project !== null ? Number(prior?.project) : undefined),
        examScore: row.examScore ?? (prior?.examScore !== null ? Number(prior?.examScore) : undefined),
      };

      const total = calculateResultTotal({
        score: prior?.score,
        firstTest: merged.firstTest,
        midTermTest: merged.midTermTest,
        project: merged.project,
        examScore: merged.examScore,
      });

      await tx.result.upsert({
        where: {
          studentProfileId_subjectId_classId_termId_sessionId: {
            studentProfileId: row.studentProfileId,
            subjectId: params.subjectId,
            classId: params.classId,
            termId: params.termId,
            sessionId: params.sessionId,
          },
        },
        update: {
          firstTest: row.firstTest,
          midTermTest: row.midTermTest,
          project: row.project,
          examScore: row.examScore,
          isMock: Boolean(row.isMock),
          score: total,
          batchUploadId: batch.id,
        },
        create: {
          studentProfileId: row.studentProfileId,
          subjectId: params.subjectId,
          classId: params.classId,
          termId: params.termId,
          sessionId: params.sessionId,
          firstTest: row.firstTest ?? null,
          midTermTest: row.midTermTest ?? null,
          project: row.project ?? null,
          examScore: row.examScore ?? null,
          isMock: Boolean(row.isMock),
          score: total,
          batchUploadId: batch.id,
        },
      });
    }

    return batch;
  });
}
