import { randomUUID } from "node:crypto";
import { prisma } from "../src/lib/prisma";
import { generateResultPdf } from "../src/lib/pdf/results-pdf";

async function main() {
  const runId = randomUUID().slice(0, 8);
  const email = `smoke-admin-${runId}@example.com`;
  const admission = `SMK-${runId.toUpperCase()}`;

  const user = await prisma.user.create({
    data: {
      email,
      passwordHash: "not-used",
      role: "student",
      firstName: "Smoke",
      lastName: "Student",
    },
  });

  const session = await prisma.academicSession.create({
    data: {
      name: `Smoke Session ${runId}`,
      startDate: new Date("2025-09-01"),
      endDate: new Date("2026-07-31"),
    },
  });

  const term = await prisma.term.create({
    data: {
      name: `Smoke Term ${runId}`,
      sessionId: session.id,
      startDate: new Date("2025-09-01"),
      endDate: new Date("2025-12-15"),
    },
  });

  const classRoom = await prisma.classroom.create({
    data: { name: `Smoke Class ${runId}`, level: "college" },
  });

  const subject = await prisma.subject.create({
    data: { name: "Mathematics", classId: classRoom.id },
  });

  const student = await prisma.studentProfile.create({
    data: {
      userId: user.id,
      fullName: "Smoke Student",
      admissionNumber: admission,
      classId: classRoom.id,
    },
  });

  await prisma.result.create({
    data: {
      studentProfileId: student.id,
      subjectId: subject.id,
      classId: classRoom.id,
      termId: term.id,
      sessionId: session.id,
      score: 88.5,
    },
  });

  const results = await prisma.result.findMany({
    where: {
      studentProfileId: student.id,
      sessionId: session.id,
      termId: term.id,
    },
    include: { subject: true },
  });

  if (results.length !== 1) {
    throw new Error("Smoke test failed: expected one result row.");
  }

  const pdf = await generateResultPdf({
    schoolName: "Fruitful Vines Schools",
    studentName: student.fullName,
    className: classRoom.name,
    sessionName: session.name,
    termName: term.name,
    generatedAt: new Date(),
    rows: results.map((row) => ({ subject: row.subject.name, score: Number(row.score) })),
  });

  if (pdf.byteLength < 500) {
    throw new Error("Smoke test failed: generated PDF was unexpectedly small.");
  }

  console.log("Smoke test passed: result upload path + PDF generation are operational.");

  await prisma.result.deleteMany({ where: { studentProfileId: student.id } });
  await prisma.studentProfile.delete({ where: { id: student.id } });
  await prisma.subject.delete({ where: { id: subject.id } });
  await prisma.classroom.delete({ where: { id: classRoom.id } });
  await prisma.term.delete({ where: { id: term.id } });
  await prisma.academicSession.delete({ where: { id: session.id } });
  await prisma.user.delete({ where: { id: user.id } });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
