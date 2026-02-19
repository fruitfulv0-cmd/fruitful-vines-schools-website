"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const sessionSchema = z.object({
    name: z.string().min(1, "Session Name is required"),
    startDate: z.string().transform((str) => new Date(str)),
    endDate: z.string().transform((str) => new Date(str)),
});

const termSchema = z.object({
    name: z.string().min(1, "Term Name is required"),
    sessionId: z.string().uuid(),
    startDate: z.string().transform((str) => new Date(str)),
    endDate: z.string().transform((str) => new Date(str)),
}).refine((data) => data.endDate > data.startDate, {
    message: "End date must be after start date",
    path: ["endDate"],
});

export async function createSession(prevState: any, formData: FormData) {
    const validated = sessionSchema.safeParse({
        name: formData.get("name"),
        startDate: formData.get("startDate"),
        endDate: formData.get("endDate"),
    });

    if (!validated.success) {
        return { error: "Validation failed", errors: validated.error.flatten().fieldErrors };
    }

    // Overlap check
    const overlapping = await prisma.academicSession.findFirst({
        where: {
            OR: [
                { startDate: { lte: validated.data.endDate }, endDate: { gte: validated.data.startDate } },
            ],
        },
    });

    if (overlapping) {
        return { error: `Session overlaps with existing session: ${overlapping.name}` };
    }

    try {
        await prisma.academicSession.create({
            data: validated.data,
        });
        revalidatePath("/admin/sessions");
        return { success: true, message: "Session created successfully" };
    } catch (error) {
        return { error: "Failed to create session. It might already exist." };
    }
}

export async function createTerm(prevState: any, formData: FormData) {
    const validated = termSchema.safeParse({
        name: formData.get("name"),
        sessionId: formData.get("sessionId"),
        startDate: formData.get("startDate"),
        endDate: formData.get("endDate"),
    });

    if (!validated.success) {
        return { error: "Validation failed", errors: validated.error.flatten().fieldErrors };
    }

    try {
        await prisma.term.create({
            data: validated.data,
        });
        revalidatePath("/admin/sessions");
        return { success: true, message: "Term created successfully" };
    } catch (error) {
        return { error: "Failed to create term. It might already exist in this session." };
    }
}

export async function deleteSession(sessionId: string) {
    try {
        await prisma.academicSession.delete({
            where: { id: sessionId },
        });
        revalidatePath("/admin/sessions");
        return { success: true };
    } catch (error) {
        return { error: "Failed to delete session" };
    }
}

export async function deleteTerm(termId: string) {
    try {
        await prisma.term.delete({
            where: { id: termId },
        });
        revalidatePath("/admin/sessions");
        return { success: true };
    } catch (error) {
        return { error: "Failed to delete term" };
    }
}
