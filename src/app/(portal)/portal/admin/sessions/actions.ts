"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAuth } from "@/lib/auth/rbac";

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

async function assertAdminAccess() {
    await requireAuth(["admin", "super_admin"]);
}

export async function createSession(prevState: any, formData: FormData) {
    await assertAdminAccess();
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
        const existingCount = await prisma.academicSession.count();
        await prisma.academicSession.create({
            data: {
                ...validated.data,
                isActive: existingCount === 0,
            },
        });
        revalidatePath("/portal/admin/sessions");
        return { success: true, message: "Session created successfully" };
    } catch (error) {
        return { error: "Failed to create session. It might already exist." };
    }
}

export async function createTerm(prevState: any, formData: FormData) {
    await assertAdminAccess();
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
        const existingCount = await prisma.term.count({
            where: { sessionId: validated.data.sessionId },
        });
        await prisma.term.create({
            data: {
                ...validated.data,
                isActive: existingCount === 0,
            },
        });
        revalidatePath("/portal/admin/sessions");
        return { success: true, message: "Term created successfully" };
    } catch (error) {
        return { error: "Failed to create term. It might already exist in this session." };
    }
}

export async function deleteSession(sessionId: string) {
    await assertAdminAccess();
    try {
        await prisma.academicSession.delete({
            where: { id: sessionId },
        });
        revalidatePath("/portal/admin/sessions");
        return { success: true };
    } catch (error) {
        return { error: "Failed to delete session" };
    }
}

export async function deleteTerm(termId: string) {
    await assertAdminAccess();
    try {
        await prisma.term.delete({
            where: { id: termId },
        });
        revalidatePath("/portal/admin/sessions");
        return { success: true };
    } catch (error) {
        return { error: "Failed to delete term" };
    }
}

export async function setActiveSession(sessionId: string) {
    await assertAdminAccess();
    try {
        await prisma.$transaction(async (tx) => {
            await tx.academicSession.updateMany({
                data: { isActive: false },
            });
            await tx.academicSession.update({
                where: { id: sessionId },
                data: { isActive: true },
            });
        });
        revalidatePath("/portal/admin/sessions");
        return { success: true };
    } catch (error) {
        return { error: "Failed to set active session" };
    }
}

export async function setActiveTerm(termId: string) {
    await assertAdminAccess();
    try {
        const term = await prisma.term.findUnique({
            where: { id: termId },
            select: { sessionId: true },
        });
        if (!term) return { error: "Term not found" };

        await prisma.$transaction(async (tx) => {
            await tx.term.updateMany({
                where: { sessionId: term.sessionId },
                data: { isActive: false },
            });
            await tx.term.update({
                where: { id: termId },
                data: { isActive: true },
            });
        });
        revalidatePath("/portal/admin/sessions");
        return { success: true };
    } catch (error) {
        return { error: "Failed to set active term" };
    }
}
