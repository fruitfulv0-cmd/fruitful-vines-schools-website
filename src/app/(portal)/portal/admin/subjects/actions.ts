"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAuth } from "@/lib/auth/rbac";

const subjectSchema = z.object({
    name: z.string().min(1, "Subject name is required"),
    classId: z.string().min(1, "Class is required"),
});

export type SubjectFormState = {
    message?: string;
    error?: string;
    errors?: Record<string, string[]>;
};

async function assertAdminAccess() {
    await requireAuth(["admin", "super_admin"]);
}

export async function createSubject(
    prevState: SubjectFormState,
    formData: FormData
): Promise<SubjectFormState> {
    await assertAdminAccess();
    const validatedFields = subjectSchema.safeParse({
        name: formData.get("name"),
        classId: formData.get("classId"),
    });

    if (!validatedFields.success) {
        return {
            error: "Validation failed",
            errors: validatedFields.error.flatten().fieldErrors,
        };
    }

    const { name, classId } = validatedFields.data;

    try {
        const existingSubject = await prisma.subject.findUnique({
            where: {
                name_classId: {
                    name,
                    classId,
                },
            },
        });

        if (existingSubject) {
            return { error: "This subject already exists for the selected class." };
        }

        await prisma.subject.create({
            data: {
                name,
                classId,
            },
        });

        revalidatePath("/portal/admin/subjects");
        return { message: "Subject created successfully" };
    } catch (error) {
        console.error("Failed to create subject:", error);
        return { error: "Failed to create subject. Please try again." };
    }
}

export async function updateSubject(
    id: string,
    prevState: SubjectFormState,
    formData: FormData
): Promise<SubjectFormState> {
    await assertAdminAccess();
    const validatedFields = subjectSchema.safeParse({
        name: formData.get("name"),
        classId: formData.get("classId"),
    });

    if (!validatedFields.success) {
        return {
            error: "Validation failed",
            errors: validatedFields.error.flatten().fieldErrors,
        };
    }

    const { name, classId } = validatedFields.data;

    try {
        const existingSubject = await prisma.subject.findUnique({
            where: {
                name_classId: {
                    name,
                    classId,
                },
            },
        });

        if (existingSubject && existingSubject.id !== id) {
            return { error: "This subject already exists for the selected class." };
        }

        await prisma.subject.update({
            where: { id },
            data: {
                name,
                classId,
            },
        });

        revalidatePath("/portal/admin/subjects");
        return { message: "Subject updated successfully" };
    } catch (error) {
        console.error("Failed to update subject:", error);
        return { error: "Failed to update subject. Please try again." };
    }
}

export async function deleteSubject(id: string): Promise<{ error?: string }> {
    await assertAdminAccess();
    try {
        // Check if subject has results
        const resultCount = await prisma.result.count({
            where: { subjectId: id },
        });

        if (resultCount > 0) {
            return { error: "Cannot delete subject with existing results." };
        }

        await prisma.subject.delete({
            where: { id },
        });

        revalidatePath("/portal/admin/subjects");
        return {};
    } catch (error) {
        console.error("Failed to delete subject:", error);
        return { error: "Failed to delete subject" };
    }
}
