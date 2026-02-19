"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const gradeScaleSchema = z.object({
    grade: z.string().min(1, "Grade is required").max(2, "Grade too long"),
    minScore: z.coerce.number().min(0).max(100),
    maxScore: z.coerce.number().min(0).max(100),
    remark: z.string().min(1, "Remark is required"),
});

export async function createGradeScale(prevState: any, formData: FormData) {
    const validated = gradeScaleSchema.safeParse({
        grade: formData.get("grade"),
        minScore: formData.get("minScore"),
        maxScore: formData.get("maxScore"),
        remark: formData.get("remark"),
    });

    if (!validated.success) {
        return { error: "Validation failed", errors: validated.error.flatten().fieldErrors };
    }

    const min = validated.data.minScore;
    const max = validated.data.maxScore;

    if (min >= max) {
        return { error: "Min score must be less than Max score" };
    }

    // Check overlap
    const overlap = await (prisma as any).gradeScale.findFirst({
        where: {
            OR: [
                { minScore: { lte: max }, maxScore: { gte: min } }
            ]
        }
    });

    if (overlap) {
        return { error: `Range overlaps with existing grade ${overlap.grade} (${overlap.minScore}-${overlap.maxScore})` };
    }

    try {
        await (prisma as any).gradeScale.create({
            data: {
                grade: validated.data.grade,
                minScore: validated.data.minScore,
                maxScore: validated.data.maxScore,
                remark: validated.data.remark,
            },
        });
        revalidatePath("/admin/grading");
        return { success: true, message: "Grade scale created successfully" };
    } catch (error) {
        return { error: "Failed to create grade scale. It might already exist." };
    }
}

export async function updateGradeScale(id: string, prevState: any, formData: FormData) {
    const validated = gradeScaleSchema.safeParse({
        grade: formData.get("grade"),
        minScore: formData.get("minScore"),
        maxScore: formData.get("maxScore"),
        remark: formData.get("remark"),
    });

    if (!validated.success) {
        return { error: "Validation failed", errors: validated.error.flatten().fieldErrors };
    }

    const min = validated.data.minScore;
    const max = validated.data.maxScore;

    if (min >= max) {
        return { error: "Min score must be less than Max score" };
    }

    // Check overlap (excluding self)
    const overlap = await (prisma as any).gradeScale.findFirst({
        where: {
            id: { not: id },
            OR: [
                { minScore: { lte: max }, maxScore: { gte: min } }
            ]
        }
    });

    if (overlap) {
        return { error: `Range overlaps with existing grade ${overlap.grade} (${overlap.minScore}-${overlap.maxScore})` };
    }

    try {
        await (prisma as any).gradeScale.update({
            where: { id },
            data: {
                grade: validated.data.grade,
                minScore: validated.data.minScore,
                maxScore: validated.data.maxScore,
                remark: validated.data.remark,
            },
        });
        revalidatePath("/admin/grading");
        return { success: true, message: "Grade scale updated successfully" };
    } catch (error) {
        return { error: "Failed to update grade scale." };
    }
}

export async function deleteGradeScale(id: string) {
    try {
        await (prisma as any).gradeScale.delete({
            where: { id },
        });
        revalidatePath("/admin/grading");
        return { success: true };
    } catch (error) {
        return { error: "Failed to delete grade scale" };
    }
}
