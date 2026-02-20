"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/lib/auth/config";

const resultSchema = z.object({
    studentId: z.string().uuid(),
    score: z.coerce.number().min(0).max(100),
});

const bulkResultSchema = z.object({
    results: z.array(resultSchema),
    classId: z.string().uuid(),
    subjectId: z.string().uuid(),
    termId: z.string().uuid(),
    sessionId: z.string().uuid(),
});

export type ResultFormState = {
    message?: string;
    error?: string;
    errors?: Record<string, string[]>;
    success?: boolean;
};

export async function saveResults(
    prevState: ResultFormState,
    formData: FormData
): Promise<ResultFormState> {
    const session = await auth();
    if (!session || session.user.role !== "teacher") {
        return { error: "Unauthorized" };
    }

    const classId = formData.get("classId") as string;
    const subjectId = formData.get("subjectId") as string;
    const termId = formData.get("termId") as string;
    const sessionId = formData.get("sessionId") as string;

    // Verify Teacher Assignment
    const teacher = await (prisma as any).teacherProfile.findUnique({
        where: { userId: session.user.id },
    });

    if (!teacher) return { error: "Teacher profile not found." };

    const assignment = await (prisma as any).teacherClassAssignment.findFirst({
        where: {
            teacherProfileId: teacher.id,
            classId: classId,
        },
    });

    if (!assignment) {
        return { error: "You are not assigned to this class." };
    }

    // Extract student scores dynamically
    const results: { studentId: string; score: number }[] = [];

    for (const [key, value] of formData.entries()) {
        if (key.startsWith("student_")) {
            const studentId = key.replace("student_", "");
            const score = Number(value);
            if (!isNaN(score) && value !== "") {
                results.push({ studentId, score });
            }
        }
    }

    const validated = bulkResultSchema.safeParse({
        results,
        classId,
        subjectId,
        termId,
        sessionId,
    });

    if (!validated.success) {
        return {
            error: "Validation failed",
            errors: validated.error.flatten().fieldErrors,
        };
    }

    const data = validated.data;

    try {
        const [subject, term] = await Promise.all([
            prisma.subject.findUnique({
                where: { id: data.subjectId },
                select: { classId: true },
            }),
            prisma.term.findUnique({
                where: { id: data.termId },
                select: { sessionId: true },
            }),
        ]);

        if (!subject || subject.classId !== data.classId) {
            return { error: "Subject does not belong to the selected class." };
        }
        if (!term || term.sessionId !== data.sessionId) {
            return { error: "Term does not belong to the selected session." };
        }

        await prisma.$transaction(async (tx) => {
            const batch = await tx.resultBatchUpload.create({
                data: {
                    uploaderUserId: session.user.id,
                    classId: data.classId,
                    subjectId: data.subjectId,
                    termId: data.termId,
                    sessionId: data.sessionId,
                    method: "MANUAL",
                    status: "DRAFT",
                    originalFilename: `manual-entry-${new Date().toISOString()}.json`,
                },
            });

            for (const result of data.results) {
                await tx.result.upsert({
                    where: {
                        studentProfileId_subjectId_classId_termId_sessionId: {
                            studentProfileId: result.studentId,
                            subjectId: data.subjectId,
                            classId: data.classId,
                            termId: data.termId,
                            sessionId: data.sessionId,
                        },
                    },
                    update: {
                        score: result.score,
                        batchUploadId: batch.id,
                    },
                    create: {
                        studentProfileId: result.studentId,
                        subjectId: data.subjectId,
                        classId: data.classId,
                        termId: data.termId,
                        sessionId: data.sessionId,
                        batchUploadId: batch.id,
                        score: result.score,
                    },
                });
            }
        });

        revalidatePath(`/portal/teacher/classes/${classId}/subjects/${subjectId}`);
        return { message: "Results saved successfully", success: true };
    } catch (error) {
        console.error("Failed to save results:", error);
        return { error: "Failed to save results. Please try again." };
    }
}
