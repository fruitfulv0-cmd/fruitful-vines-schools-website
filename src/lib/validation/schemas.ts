import { z } from "zod";

const passwordComplexity = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

export const contactSchema = z.object({
  name: z.string().min(2).max(100),
  phone: z.string().optional(),
  email: z.string().email(),
  program: z.enum(["Crèche", "Nursery", "Primary", "College", "Other"]).optional(),
  message: z.string().min(10).max(2000),
});

export const createUserSchema = z.object({
  email: z.string().email(),
  password: z.string().regex(passwordComplexity, "Password must include uppercase, lowercase, and number."),
  first_name: z.string().min(1),
  last_name: z.string().min(1),
  role: z.enum(["super_admin", "admin", "hod", "teacher", "student", "parent"]),
  phone: z.string().optional(),
});

export const attendanceSchema = z.object({
  student_id: z.string().uuid(),
  class_id: z.string().uuid(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  status: z.enum(["present", "absent", "late", "excused"]),
});

export const resultSchema = z.object({
  student_id: z.string().uuid(),
  subject_id: z.string().uuid(),
  term_id: z.string().uuid(),
  ca_score: z.number().min(0).max(100).optional(),
  exam_score: z.number().min(0).max(100).optional(),
  grade: z.string().optional(),
  comment: z.string().max(500).optional(),
});

export const paymentSchema = z.object({
  student_id: z.string().uuid(),
  fee_type_id: z.string().uuid(),
  amount_paid: z.number().positive(),
  payment_method: z.string().default("cash"),
  reference: z.string().optional(),
});

export const uploadSignSchema = z.object({
  filename: z.string().min(1),
  contentType: z.string().min(1),
  entityType: z.string().optional(),
  entityId: z.string().uuid().optional(),
});

export const roleSchema = z.enum(["super_admin", "admin", "hod", "teacher", "student", "parent"]);

export const createPortalUserSchema = z.object({
  email: z.string().email(),
  password: z.string().regex(passwordComplexity, "Password must include uppercase, lowercase, and number."),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  role: roleSchema,
});

export const studentProfileSchema = z.object({
  userId: z.string().uuid(),
  fullName: z.string().min(2),
  admissionNumber: z.string().min(2),
  classId: z.string().uuid().optional(),
});

export const teacherProfileSchema = z.object({
  userId: z.string().uuid(),
  fullName: z.string().min(2),
});

export const parentProfileSchema = z.object({
  userId: z.string().uuid(),
  fullName: z.string().min(2),
});

export const parentStudentLinkSchema = z.object({
  parentProfileId: z.string().uuid(),
  studentProfileId: z.string().uuid(),
});

export const sessionSchema = z.object({
  name: z.string().min(3),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export const termSchema = z.object({
  name: z.string().min(2),
  sessionId: z.string().uuid(),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  registrationOpenAt: z.string().optional(),
  registrationCloseAt: z.string().optional(),
});

export const classSchema = z.object({
  name: z.string().min(2),
  level: z.string().min(2),
  departmentId: z.string().uuid().optional(),
});

export const subjectSchema = z.object({
  name: z.string().min(2),
  classId: z.string().uuid(),
});

export const teacherClassAssignmentSchema = z.object({
  teacherProfileId: z.string().uuid(),
  classId: z.string().uuid(),
});

export const announcementSchema = z.object({
  title: z.string().min(3),
  body: z.string().min(5),
  audience: z.enum(["ALL", "TEACHERS", "STUDENTS", "PARENTS", "PTA", "BOARD"]),
  category: z.enum(["GENERAL", "PTA", "BOARD", "EXAM", "ACTIVITY", "SCHOLARSHIP"]),
});

export const departmentSchema = z.object({
  name: z.string().min(2),
  description: z.string().max(500).optional(),
  hodUserId: z.string().uuid().optional(),
});

export const manualResultUploadSchema = z.object({
  classId: z.string().uuid(),
  subjectId: z.string().uuid(),
  termId: z.string().uuid(),
  sessionId: z.string().uuid(),
});

export const feeEvidenceCreateSchema = z.object({
  studentProfileId: z.string().uuid(),
  termId: z.string().uuid(),
  sessionId: z.string().uuid(),
  category: z.enum(["TUITION", "PTA", "EXAM", "OTHER"]),
  r2Key: z.string().min(1),
  fileName: z.string().min(1),
  mimeType: z.enum(["application/pdf", "image/jpeg", "image/png"]),
  sizeBytes: z.number().int().positive().max(5 * 1024 * 1024),
  paymentDate: z.string().optional(),
  paymentChannel: z.string().max(120).optional(),
  comment: z.string().max(500).optional(),
});

export const registrationRequestSchema = z.object({
  email: z.string().email(),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  phone: z.string().max(40).optional(),
  wardName: z.string().max(120).optional(),
  wardAdmissionNumber: z.string().max(60).optional(),
  wardClass: z.string().max(60).optional(),
  notes: z.string().max(1000).optional(),
});
