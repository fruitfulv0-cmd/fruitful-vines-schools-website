"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAuth } from "@/lib/auth/rbac";

const classSchema = z.object({
    name: z.string().min(1, "Class name is required"),
    level: z.string().min(1, "Level is required"),
});

export type ClassFormState = {
    message?: string;
    error?: string;
    errors?: Record<string, string[]>;
};

async function assertAdminAccess() {
    await requireAuth(["admin", "super_admin"]);
}

export async function createClass(
    prevState: ClassFormState,
    formData: FormData
): Promise<ClassFormState> {
    await assertAdminAccess();
    const validatedFields = classSchema.safeParse({
        name: formData.get("name"),
        level: formData.get("level"),
    });

    if (!validatedFields.success) {
        return {
            error: "Validation failed",
            errors: validatedFields.error.flatten().fieldErrors,
        };
    }

    const { name, level } = validatedFields.data;

    try {
        const existingClass = await prisma.classroom.findUnique({
            where: { name },
        });
        if (existingClass) {
            return { error: "A class with this name already exists." };
        }

        await prisma.classroom.create({
            data: {
                name,
                level,
            },
        });

        revalidatePath("/portal/admin/classes");
        return { message: "Class created successfully" };
    } catch (error) {
        console.error("Failed to create class:", error);
        return { error: "Failed to create class. Please try again." };
    }
}

export async function updateClass(
    id: string,
    prevState: ClassFormState,
    formData: FormData
): Promise<ClassFormState> {
    await assertAdminAccess();
    const validatedFields = classSchema.safeParse({
        name: formData.get("name"),
        level: formData.get("level"),
    });

    if (!validatedFields.success) {
        return {
            error: "Validation failed",
            errors: validatedFields.error.flatten().fieldErrors,
        };
    }

    const { name, level } = validatedFields.data;

    try {
        const existingClass = await prisma.classroom.findUnique({
            where: { name },
        });

        if (existingClass && existingClass.id !== id) {
            return { error: "A class with this name already exists." };
        }

        await prisma.classroom.update({
            where: { id },
            data: {
                name,
                level,
            },
        });

        revalidatePath("/portal/admin/classes");
        return { message: "Class updated successfully" };
    } catch (error) {
        console.error("Failed to update class:", error);
        return { error: "Failed to update class. Please try again." };
    }
}

export async function deleteClass(id: string): Promise<{ error?: string }> {
    await assertAdminAccess();
    try {
        // Check if class has students
        const studentCount = await prisma.studentProfile.count({
            where: { classId: id },
        });

        if (studentCount > 0) {
            return { error: "Cannot delete class with existing students." };
        }

        await prisma.classroom.delete({
            where: { id },
        });

        revalidatePath("/portal/admin/classes");
        return {};
    } catch (error) {
        console.error("Failed to delete class:", error);
        return { error: "Failed to delete class" };
    }
}
