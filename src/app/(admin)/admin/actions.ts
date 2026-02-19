"use server";

import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth/rbac";

export async function searchAdmin(query: string) {
    // Ensure only admins can search
    await requireAuth(["admin"]);

    if (!query || query.length < 2) return null;

    const [users, students, teachers] = await Promise.all([
        prisma.user.findMany({
            where: {
                OR: [
                    { email: { contains: query, mode: "insensitive" } },
                    { firstName: { contains: query, mode: "insensitive" } },
                    { lastName: { contains: query, mode: "insensitive" } },
                ],
            },
            select: { id: true, firstName: true, lastName: true, email: true, role: true },
            take: 5,
        }),
        prisma.studentProfile.findMany({
            where: {
                OR: [
                    { fullName: { contains: query, mode: "insensitive" } },
                    { admissionNumber: { contains: query, mode: "insensitive" } },
                ],
            },
            select: { id: true, fullName: true, admissionNumber: true, classRoom: { select: { name: true } } },
            take: 5,
        }),
        prisma.teacherProfile.findMany({
            where: {
                fullName: { contains: query, mode: "insensitive" },
            },
            select: { id: true, fullName: true, userId: true },
            take: 5,
        }),
    ]);

    return { users, students, teachers };
}
