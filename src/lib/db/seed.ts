import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

async function upsertUser(params: {
  email: string;
  password: string;
  role: "super_admin" | "admin" | "hod" | "teacher" | "student" | "parent";
  firstName: string;
  lastName: string;
  twoFactorEnabled?: boolean;
  twoFactorSecretEncrypted?: string | null;
  preserveTwoFactorState?: boolean;
}) {
  const passwordHash = await bcrypt.hash(params.password, 12);
  const email = params.email.toLowerCase();
  const existing = params.preserveTwoFactorState
    ? await prisma.user.findUnique({
      where: { email },
      select: {
        twoFactorEnabled: true,
        twoFactorSecret: true,
        twoFactorSecretEncrypted: true,
        twoFactorVerifiedAt: true,
        twoFactorBackupCodesHashed: true,
      },
    })
    : null;

  return prisma.user.upsert({
    where: { email },
    update: {
      passwordHash,
      role: params.role,
      firstName: params.firstName,
      lastName: params.lastName,
      isActive: true,
      twoFactorEnabled: existing?.twoFactorEnabled ?? params.twoFactorEnabled ?? false,
      twoFactorSecret: existing?.twoFactorSecret ?? null,
      twoFactorSecretEncrypted: existing?.twoFactorSecretEncrypted ?? params.twoFactorSecretEncrypted ?? null,
      twoFactorVerifiedAt: existing?.twoFactorVerifiedAt ?? null,
      twoFactorBackupCodesHashed: existing?.twoFactorBackupCodesHashed ?? [],
    },
    create: {
      email,
      passwordHash,
      role: params.role,
      firstName: params.firstName,
      lastName: params.lastName,
      isActive: true,
      twoFactorEnabled: params.twoFactorEnabled ?? false,
      twoFactorSecret: null,
      twoFactorSecretEncrypted: params.twoFactorSecretEncrypted ?? null,
      twoFactorVerifiedAt: null,
      twoFactorBackupCodesHashed: [],
    },
  });
}

async function main() {
  const superAdminEmail = process.env.SUPER_ADMIN_EMAIL ?? "superadmin@fruitfulvines.edu.ng";
  const superAdminPassword = process.env.SUPER_ADMIN_PASSWORD ?? "SuperAdmin_1234";
  const adminEmail = process.env.ADMIN_EMAIL ?? "admin@fruitfulvines.edu.ng";
  const adminPassword = process.env.ADMIN_PASSWORD ?? "ChangeMe_1234";
  const hodEmail = process.env.HOD_EMAIL ?? process.env.TEST_HOD_EMAIL ?? "hod@fruitfulvines.edu.ng";
  const hodPassword = process.env.HOD_PASSWORD ?? process.env.TEST_HOD_PASSWORD ?? "Hod_12345";

  const superAdmin = await upsertUser({
    email: superAdminEmail,
    password: superAdminPassword,
    role: "super_admin",
    firstName: process.env.SUPER_ADMIN_FIRST_NAME ?? "Super",
    lastName: process.env.SUPER_ADMIN_LAST_NAME ?? "Admin",
    twoFactorEnabled: false,
    twoFactorSecretEncrypted: null,
    preserveTwoFactorState: false,
  });
  console.log(`Seeded super admin user: ${superAdmin.email}`);

  const admin = await upsertUser({
    email: adminEmail,
    password: adminPassword,
    role: "admin",
    firstName: process.env.ADMIN_FIRST_NAME ?? "Portal",
    lastName: process.env.ADMIN_LAST_NAME ?? "Admin",
    twoFactorEnabled: false,
    twoFactorSecretEncrypted: null,
    preserveTwoFactorState: false,
  });
  console.log(`Seeded admin user: ${admin.email}`);

  const teacher = await upsertUser({
    email: process.env.TEST_TEACHER_EMAIL ?? "teacher@fruitfulvines.edu.ng",
    password: process.env.TEST_TEACHER_PASSWORD ?? "Teacher_1234",
    role: "teacher",
    firstName: "Test",
    lastName: "Teacher",
  });
  const student = await upsertUser({
    email: process.env.TEST_STUDENT_EMAIL ?? "student@fruitfulvines.edu.ng",
    password: process.env.TEST_STUDENT_PASSWORD ?? "Student_1234",
    role: "student",
    firstName: "Test",
    lastName: "Student",
  });
  const parent = await upsertUser({
    email: process.env.TEST_PARENT_EMAIL ?? "parent@fruitfulvines.edu.ng",
    password: process.env.TEST_PARENT_PASSWORD ?? "Parent_1234",
    role: "parent",
    firstName: "Test",
    lastName: "Parent",
  });
  const hod = await upsertUser({
    email: hodEmail,
    password: hodPassword,
    role: "hod",
    firstName: process.env.HOD_FIRST_NAME ?? "Test",
    lastName: process.env.HOD_LAST_NAME ?? "HoD",
    twoFactorEnabled: false,
    twoFactorSecretEncrypted: null,
    preserveTwoFactorState: true,
  });

  const classRoom = await prisma.classroom.upsert({
    where: { name: process.env.TEST_CLASS_NAME ?? "Primary 5A" },
    update: { level: process.env.TEST_CLASS_LEVEL ?? "Primary" },
    create: {
      name: process.env.TEST_CLASS_NAME ?? "Primary 5A",
      level: process.env.TEST_CLASS_LEVEL ?? "Primary",
    },
  });

  const department = await prisma.department.upsert({
    where: { name: process.env.TEST_DEPARTMENT_NAME ?? "Sciences" },
    update: {
      hodUserId: hod.id,
    },
    create: {
      name: process.env.TEST_DEPARTMENT_NAME ?? "Sciences",
      description: "Default seeded department",
      hodUserId: hod.id,
    },
  });

  await prisma.classroom.update({
    where: { id: classRoom.id },
    data: { departmentId: department.id },
  });

  const subject = await prisma.subject.upsert({
    where: {
      name_classId: {
        name: process.env.TEST_SUBJECT_NAME ?? "Mathematics",
        classId: classRoom.id,
      },
    },
    update: {},
    create: {
      name: process.env.TEST_SUBJECT_NAME ?? "Mathematics",
      classId: classRoom.id,
    },
  });

  const currentSessionYear = new Date().getFullYear();
  const sessionName = `${currentSessionYear}/${currentSessionYear + 1}`;
  const academicSession = await prisma.academicSession.upsert({
    where: { name: sessionName },
    update: { isActive: true },
    create: {
      name: sessionName,
      startDate: new Date(`${currentSessionYear}-09-01`),
      endDate: new Date(`${currentSessionYear + 1}-07-31`),
      isActive: true,
    },
  });

  const term = await prisma.term.upsert({
    where: {
      name_sessionId: {
        name: "First Term",
        sessionId: academicSession.id,
      },
    },
    update: { isActive: true },
    create: {
      name: "First Term",
      sessionId: academicSession.id,
      startDate: new Date(`${currentSessionYear}-09-01`),
      endDate: new Date(`${currentSessionYear}-12-20`),
      isActive: true,
    },
  });

  const teacherProfile = await prisma.teacherProfile.upsert({
    where: { userId: teacher.id },
    update: { fullName: `${teacher.firstName} ${teacher.lastName}` },
    create: { userId: teacher.id, fullName: `${teacher.firstName} ${teacher.lastName}` },
  });

  const studentProfile = await prisma.studentProfile.upsert({
    where: { userId: student.id },
    update: {
      fullName: `${student.firstName} ${student.lastName}`,
      admissionNumber: process.env.TEST_STUDENT_ADMISSION_NUMBER ?? "FV-TEST-001",
      classId: classRoom.id,
    },
    create: {
      userId: student.id,
      fullName: `${student.firstName} ${student.lastName}`,
      admissionNumber: process.env.TEST_STUDENT_ADMISSION_NUMBER ?? "FV-TEST-001",
      classId: classRoom.id,
    },
  });

  const parentProfile = await prisma.parentProfile.upsert({
    where: { userId: parent.id },
    update: { fullName: `${parent.firstName} ${parent.lastName}` },
    create: { userId: parent.id, fullName: `${parent.firstName} ${parent.lastName}` },
  });

  await prisma.teacherClassAssignment.upsert({
    where: {
      teacherProfileId_classId_subjectId: {
        teacherProfileId: teacherProfile.id,
        classId: classRoom.id,
        subjectId: subject.id,
      },
    },
    update: {},
    create: {
      teacherProfileId: teacherProfile.id,
      classId: classRoom.id,
      subjectId: subject.id,
    },
  });

  await prisma.parentStudentLink.upsert({
    where: {
      parentProfileId_studentProfileId: {
        parentProfileId: parentProfile.id,
        studentProfileId: studentProfile.id,
      },
    },
    update: {},
    create: {
      parentProfileId: parentProfile.id,
      studentProfileId: studentProfile.id,
    },
  });

  await prisma.result.upsert({
    where: {
      studentProfileId_subjectId_classId_termId_sessionId: {
        studentProfileId: studentProfile.id,
        subjectId: subject.id,
        classId: classRoom.id,
        termId: term.id,
        sessionId: academicSession.id,
      },
    },
    update: { score: 85 },
    create: {
      studentProfileId: studentProfile.id,
      subjectId: subject.id,
      classId: classRoom.id,
      termId: term.id,
      sessionId: academicSession.id,
      score: 85,
    },
  });

  console.log(`Seeded teacher user: ${teacher.email}`);
  console.log(`Seeded student user: ${student.email}`);
  console.log(`Seeded parent user: ${parent.email}`);
  console.log(`Seeded hod user: ${hod.email}`);
  console.log(`Seeded class/subject/session/term + assignment/link + sample result`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
