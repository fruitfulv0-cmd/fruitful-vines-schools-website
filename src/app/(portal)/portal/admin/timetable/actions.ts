"use server";

import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth/rbac";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const timetableSchema = z.object({
    classId: z.string().uuid(),
    subjectId: z.string().uuid(),
    dayOfWeek: z.enum(["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"]),
    startTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid time format (HH:mm)"),
    endTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Invalid time format (HH:mm)"),
}).refine((data) => data.endTime > data.startTime, {
    message: "End time must be after start time",
    path: ["endTime"],
});

export async function createTimetableEntry(prevState: any, formData: FormData) {
    await requireAuth(["admin", "super_admin"]);

    const validated = timetableSchema.safeParse({
        classId: formData.get("classId"),
        subjectId: formData.get("subjectId"),
        dayOfWeek: formData.get("dayOfWeek"),
        startTime: formData.get("startTime"),
        endTime: formData.get("endTime"),
    });

    if (!validated.success) {
        return { error: "Validation failed", errors: validated.error.flatten().fieldErrors };
    }

    // Conflict Check
    const conflict = await (prisma as any).timetable.findFirst({
        where: {
            classId: validated.data.classId,
            dayOfWeek: validated.data.dayOfWeek,
            OR: [
                {
                    AND: [
                        { startTime: { lt: validated.data.endTime } },
                        { endTime: { gt: validated.data.startTime } }
                    ]
                }
            ]
        }
    });

    if (conflict) {
        return { error: `Time slot conflicts with existing entry` };
    }

    try {
        await (prisma as any).timetable.create({
            data: validated.data,
        });
        revalidatePath("/portal/admin/timetable");
        return { success: true, message: "Entry added successfully" };
    } catch (error) {
        return { error: "Failed to add entry." };
    }
}

export async function deleteTimetableEntry(id: string) {
    await requireAuth(["admin", "super_admin"]);

    try {
        await (prisma as any).timetable.delete({
            where: { id },
        });
        revalidatePath("/portal/admin/timetable");
        return { success: true };
    } catch (error) {
        return { error: "Failed to delete entry" };
    }
}
