import { z } from "zod";

export const contactSchema = z.object({
  name: z.string().min(2).max(100),
  phone: z.string().optional(),
  email: z.string().email(),
  program: z.enum(["Crèche", "Nursery", "Primary", "College", "Other"]).optional(),
  message: z.string().min(10).max(2000),
});

export const createUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  first_name: z.string().min(1),
  last_name: z.string().min(1),
  role: z.enum(["admin", "teacher", "student", "parent"]),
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
