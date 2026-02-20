"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { requireAuth } from "@/lib/auth/rbac";

const teacherSchema = z.object({
    firstName: z.string().min(1, "First name is required"),
    lastName: z.string().min(1, "Last name is required"),
    email: z.string().email("Invalid email address"),
});

export type TeacherFormState = {
    message?: string;
    error?: string;
    errors?: Record<string, string[]>;
};

async function assertAdminAccess() {
    await requireAuth(["admin", "super_admin"]);
}

export async function createTeacher(
    prevState: TeacherFormState,
    formData: FormData
): Promise<TeacherFormState> {
    await assertAdminAccess();
    const validatedFields = teacherSchema.safeParse({
        firstName: formData.get("firstName"),
        lastName: formData.get("lastName"),
        email: formData.get("email"),
    });

    if (!validatedFields.success) {
        return {
            error: "Validation failed",
            errors: validatedFields.error.flatten().fieldErrors,
        };
    }

    const { firstName, lastName, email } = validatedFields.data;

    try {
        const existingUser = await prisma.user.findUnique({
            where: { email },
        });
        if (existingUser) {
            return { error: "A user with this email already exists." };
        }

        // Default password for new teachers
        const hashedPassword = await bcrypt.hash("teacher123", 10);

        await prisma.$transaction(async (tx) => {
            const user = await tx.user.create({
                data: {
                    email,
                    passwordHash: hashedPassword,
                    firstName,
                    lastName,
                    role: "teacher",
                    isActive: true,
                },
            });

            await tx.teacherProfile.create({
                data: {
                    userId: user.id,
                    fullName: `${firstName} ${lastName}`,
                },
            });
        });

        revalidatePath("/portal/admin/teachers");
        return { message: "Teacher created successfully" };
    } catch (error) {
        console.error("Failed to create teacher:", error);
        return { error: "Failed to create teacher. Please try again." };
    }
}

export async function updateTeacher(
    id: string,
    prevState: TeacherFormState,
    formData: FormData
): Promise<TeacherFormState> {
    await assertAdminAccess();
    const validatedFields = teacherSchema.safeParse({
        firstName: formData.get("firstName"),
        lastName: formData.get("lastName"),
        email: formData.get("email"),
    });

    if (!validatedFields.success) {
        return {
            error: "Validation failed",
            errors: validatedFields.error.flatten().fieldErrors,
        };
    }

    const { firstName, lastName, email } = validatedFields.data;

    try {
        const teacher = await prisma.teacherProfile.findUnique({
            where: { id },
            include: { user: true },
        });

        if (!teacher) {
            return { error: "Teacher not found" };
        }

        if (teacher.user.email !== email) {
            const existingUser = await prisma.user.findUnique({
                where: { email },
            });
            if (existingUser) {
                return { error: "Email is already in use." };
            }
        }

        await prisma.$transaction(async (tx) => {
            await tx.user.update({
                where: { id: teacher.userId },
                data: {
                    email,
                    firstName,
                    lastName,
                },
            });

            await tx.teacherProfile.update({
                where: { id },
                data: {
                    fullName: `${firstName} ${lastName}`,
                },
            });
        });

        revalidatePath("/portal/admin/teachers");
        return { message: "Teacher updated successfully" };
    } catch (error) {
        console.error("Failed to update teacher:", error);
        return { error: "Failed to update teacher. Please try again." };
    }
}

export async function deleteTeacher(id: string): Promise<{ error?: string }> {
    await assertAdminAccess();
    try {
        const teacher = await prisma.teacherProfile.findUnique({
            where: { id },
        });

        if (!teacher) {
            return { error: "Teacher not found" };
        }

        // Cascade delete user
        await prisma.user.delete({
            where: { id: teacher.userId },
        });

        revalidatePath("/portal/admin/teachers");
        return {};
    } catch (error) {
        console.error("Failed to delete teacher:", error);
        return { error: "Failed to delete teacher" };
    }
}
