"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/lib/auth/config";

const attendanceSchema = z.object({
    studentId: z.string().uuid(),
    classId: z.string().uuid(),
    subjectId: z.string().uuid().optional(),
    status: z.enum(["PRESENT", "ABSENT", "LATE", "EXCUSED"]),
    date: z.string().transform((str) => new Date(str)),
});

export async function markAttendance(prevState: any, formData: FormData) {
    const session = await auth();
    if (!session || session.user.role !== "teacher") {
        return { error: "Unauthorized access" };
    }

    const validated = attendanceSchema.safeParse({
        studentId: formData.get("studentId"),
        classId: formData.get("classId"),
        subjectId: formData.get("subjectId") || undefined,
        status: formData.get("status"),
        date: formData.get("date"),
    });

    if (!validated.success) {
        return { error: "Validation failed" };
    }

    // Use string comparison for dates to avoid timezone issues
    // Zod transforms input string to Date object (UTC 00:00 usually)
    // We want to ensure the input date is not in the future relative to the server's "today"
    const todayStr = validated.data.date.toISOString().split("T")[0];
    const nowStr = new Date().toISOString().split("T")[0];

    if (todayStr > nowStr) {
        return { error: "Cannot mark attendance for future dates." };
    }

    const today = validated.data.date;

    const term = await (prisma as any).term.findFirst({
        where: {
            startDate: { lte: today },
            endDate: { gte: today },
        },
        include: { session: true },
    });

    if (!term) {
        return { error: "No active term found for this date." };
    }

    try {
        const existing = await (prisma as any).attendanceRecord.findFirst({
            where: {
                studentProfileId: validated.data.studentId,
                classId: validated.data.classId,
                date: validated.data.date,
                subjectId: validated.data.subjectId ?? null,
            },
            select: { id: true },
        });

        if (existing) {
            await (prisma as any).attendanceRecord.update({
                where: { id: existing.id },
                data: {
                    status: validated.data.status,
                    markedById: session.user.id,
                },
            });
        } else {
            await (prisma as any).attendanceRecord.create({
                data: {
                    studentProfileId: validated.data.studentId,
                    date: validated.data.date,
                    classId: validated.data.classId,
                    subjectId: validated.data.subjectId ?? null,
                    status: validated.data.status,
                    markedById: session.user.id,
                    sessionId: term.session.id,
                    termId: term.id,
                },
            });
        }

        revalidatePath("/portal/teacher/attendance");
        return { message: "Attendance marked successfully" };
    } catch (error) {
        return { error: "Failed to mark attendance." };
    }
}

import { parse } from "csv-parse/sync";

export async function uploadAttendanceCsv(classId: string, subjectId: string | undefined, formData: FormData) {
    const session = await auth();
    if (!session || session.user.role !== "teacher") {
        return { error: "Unauthorized access" };
    }

    const file = formData.get("csv");
    if (!(file instanceof File)) {
        return { error: "No file uploaded" };
    }

    const text = await file.text();
    let records: any[] = [];

    try {
        records = parse(text, {
            columns: true,
            skip_empty_lines: true,
            trim: true,
        });
    } catch (e) {
        return { error: "Failed to parse CSV file. Ensure it is formatted correctly." };
    }

    if (records.length === 0) {
        return { error: "CSV file is empty" };
    }

    // Validate date from first record (assuming single date per upload for simplicity, or row-based)
    // The template includes Date column.
    // We will process row by row.

    const todayStr = new Date().toISOString().split("T")[0];
    let successCount = 0;

    // Pre-fetch class students to map admission number to ID
    const students = await prisma.studentProfile.findMany({
        where: { classId },
        select: { id: true, admissionNumber: true },
    });

    const studentMap = new Map(students.map(s => [s.admissionNumber, s.id]));

    // Find active term for the dates.
    // Optimization: Assume all records are for same date or fetch term per row?
    // Let's fetch current term and validate dates fall within it.
    const currentTerm = await (prisma as any).term.findFirst({
        where: {
            startDate: { lte: new Date() },
            endDate: { gte: new Date() },
        },
        include: { session: true },
    });

    if (!currentTerm) {
        return { error: "No active term found." };
    }

    for (const row of records) {
        const admissionNumber = row["Admission Number"];
        const statusRaw = row["Status (PRESENT/ABSENT/LATE/EXCUSED)"]?.toUpperCase();
        const dateStr = row["Date (YYYY-MM-DD)"];

        if (!admissionNumber || !statusRaw || !dateStr) {
            continue; // Skip invalid rows
        }

        const studentId = studentMap.get(admissionNumber);
        if (!studentId) {
            // Student not in this class or invalid admission number
            continue;
        }

        if (!["PRESENT", "ABSENT", "LATE", "EXCUSED"].includes(statusRaw)) {
            continue; // Invalid status
        }

        // Validate date is not future
        if (dateStr > todayStr) {
            continue;
        }

        try {
            const existing = await (prisma as any).attendanceRecord.findFirst({
                where: {
                    studentProfileId: studentId,
                    date: new Date(dateStr),
                    classId: classId,
                    subjectId: subjectId ?? null,
                },
                select: { id: true },
            });
            if (existing) {
                await (prisma as any).attendanceRecord.update({
                    where: { id: existing.id },
                    data: {
                        status: statusRaw,
                        markedById: session.user.id,
                    },
                });
            } else {
                await (prisma as any).attendanceRecord.create({
                    data: {
                        studentProfileId: studentId,
                        date: new Date(dateStr),
                        classId: classId,
                        subjectId: subjectId ?? null,
                        status: statusRaw,
                        markedById: session.user.id,
                        sessionId: currentTerm.session.id,
                        termId: currentTerm.id,
                    },
                });
            }
            successCount++;
        } catch (err) {
            console.error(err);
            // Continue with next row
        }
    }

    revalidatePath("/portal/teacher/attendance");
    return {
        message: `Successfully processed ${successCount} records.`,
        count: successCount
    };
}
