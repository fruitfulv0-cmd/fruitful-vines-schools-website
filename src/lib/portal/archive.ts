import { prisma } from "@/lib/prisma";

export async function archivePastAcademicData(now = new Date()) {
  const [archivedTerms, archivedSessions] = await prisma.$transaction([
    prisma.term.updateMany({
      where: {
        isArchived: false,
        endDate: { lt: now },
      },
      data: { isArchived: true },
    }),
    prisma.academicSession.updateMany({
      where: {
        isArchived: false,
        endDate: { lt: now },
      },
      data: { isArchived: true },
    }),
  ]);

  return {
    archivedTerms: archivedTerms.count,
    archivedSessions: archivedSessions.count,
  };
}
