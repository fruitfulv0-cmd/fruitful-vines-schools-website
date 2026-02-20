"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { requireAuth } from "@/lib/auth/rbac";

const studentSchema = z.object({
    firstName: z.string().min(1, "First name is required"),
    lastName: z.string().min(1, "Last name is required"),
    email: z.string().email("Invalid email address"),
    admissionNumber: z.string().min(1, "Admission number is required"),
    classId: z.string().optional(),
});

export type StudentFormState = {
    message?: string;
    error?: string;
    errors?: Record<string, string[]>;
};

async function assertAdminAccess() {
    await requireAuth(["admin", "super_admin"]);
}

export async function createStudent(
    prevState: StudentFormState,
    formData: FormData
): Promise<StudentFormState> {
    await assertAdminAccess();
    const validatedFields = studentSchema.safeParse({
        firstName: formData.get("firstName"),
        lastName: formData.get("lastName"),
        email: formData.get("email"),
        admissionNumber: formData.get("admissionNumber"),
        classId: formData.get("classId") || undefined,
    });

    if (!validatedFields.success) {
        return {
            error: "Validation failed",
            errors: validatedFields.error.flatten().fieldErrors,
        };
    }

    const { firstName, lastName, email, admissionNumber, classId } =
        validatedFields.data;

    try {
        // Check for existing email or admission number
        const existingUser = await prisma.user.findUnique({
            where: { email },
        });
        if (existingUser) {
            return { error: "A user with this email already exists." };
        }

        const existingStudent = await prisma.studentProfile.findUnique({
            where: { admissionNumber },
        });
        if (existingStudent) {
            return { error: "A student with this admission number already exists." };
        }

        // Default password for new students
        const hashedPassword = await bcrypt.hash("student123", 10);

        await prisma.$transaction(async (tx) => {
            const user = await tx.user.create({
                data: {
                    email,
                    passwordHash: hashedPassword,
                    firstName,
                    lastName,
                    role: "student",
                    isActive: true,
                },
            });

            await tx.studentProfile.create({
                data: {
                    userId: user.id,
                    fullName: `${firstName} ${lastName}`,
                    admissionNumber,
                    classId: classId || null,
                },
            });
        });

        revalidatePath("/portal/admin/students");
        return { message: "Student created successfully" };
    } catch (error) {
        console.error("Failed to create student:", error);
        return { error: "Failed to create student. Please try again." };
    }
}

export async function updateStudent(
    id: string,
    prevState: StudentFormState,
    formData: FormData
): Promise<StudentFormState> {
    await assertAdminAccess();
    const validatedFields = studentSchema.safeParse({
        firstName: formData.get("firstName"),
        lastName: formData.get("lastName"),
        email: formData.get("email"),
        admissionNumber: formData.get("admissionNumber"),
        classId: formData.get("classId") || undefined,
    });

    if (!validatedFields.success) {
        return {
            error: "Validation failed",
            errors: validatedFields.error.flatten().fieldErrors,
        };
    }

    const { firstName, lastName, email, admissionNumber, classId } =
        validatedFields.data;

    try {
        const student = await prisma.studentProfile.findUnique({
            where: { id },
            include: { user: true },
        });

        if (!student) {
            return { error: "Student not found" };
        }

        // Check if email is taken by another user
        if (student.user.email !== email) {
            const existingUser = await prisma.user.findUnique({
                where: { email },
            });
            if (existingUser) {
                return { error: "Email is already in use." };
            }
        }

        // Check if admission number is taken by another student
        if (student.admissionNumber !== admissionNumber) {
            const existingAdm = await prisma.studentProfile.findUnique({
                where: { admissionNumber },
            });
            if (existingAdm) {
                return { error: "Admission number is already in use." };
            }
        }

        await prisma.$transaction(async (tx) => {
            await tx.user.update({
                where: { id: student.userId },
                data: {
                    email,
                    firstName,
                    lastName,
                },
            });

            await tx.studentProfile.update({
                where: { id },
                data: {
                    fullName: `${firstName} ${lastName}`,
                    admissionNumber,
                    classId: classId || null,
                },
            });
        });

        revalidatePath("/portal/admin/students");
        return { message: "Student updated successfully" };
    } catch (error) {
        console.error("Failed to update student:", error);
        return { error: "Failed to update student. Please try again." };
    }
}

export async function deleteStudent(id: string): Promise<{ error?: string }> {
    await assertAdminAccess();
    try {
        const student = await prisma.studentProfile.findUnique({
            where: { id },
        });

        if (!student) {
            return { error: "Student not found" };
        }

        // Deleting the user will cascade delete the profile due to schema relation
        await prisma.user.delete({
            where: { id: student.userId },
        });

        revalidatePath("/portal/admin/students");
        return {};
    } catch (error) {
        console.error("Failed to delete student:", error);
        return { error: "Failed to delete student" };
    }
}
