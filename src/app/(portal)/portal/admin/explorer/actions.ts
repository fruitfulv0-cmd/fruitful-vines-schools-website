"use server";

import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth/rbac";

export type ExplorerFilters = {
    classId?: string;
    status?: string;
};

export async function exploreData(entity: "student" | "teacher", filters: ExplorerFilters) {
    await requireAuth(["admin", "super_admin"]);

    if (entity === "student") {
        const where: any = {};
        if (filters.classId && filters.classId !== "all") where.classId = filters.classId;
        if (filters.status && filters.status !== "all") {
            // status map to user.isActive
            where.user = {
                isActive: filters.status === "ACTIVE",
            };
        }

        const data = await prisma.studentProfile.findMany({
            where,
            include: {
                classRoom: { select: { name: true } },
                user: { select: { email: true, phone: true, isActive: true } },
                parentLinks: {
                    include: {
                        parentProfile: {
                            include: {
                                user: { select: { email: true, phone: true } }
                            }
                        }
                    }
                }
            },
            orderBy: { fullName: "asc" },
            take: 500, // Limit for performance
        });

        return data.map((s) => {
            // Get primary parent (first one found)
            const primaryParent = s.parentLinks[0]?.parentProfile;

            return {
                id: s.id,
                "Full Name": s.fullName,
                "Admission No": s.admissionNumber,
                "Class": s.classRoom?.name || "N/A",
                "Parent Name": primaryParent ? primaryParent.fullName : "N/A",
                "Parent Phone": primaryParent?.user?.phone || s.user?.phone || "N/A",
                "Status": s.user?.isActive ? "ACTIVE" : "INACTIVE",
            };
        });
    }

    if (entity === "teacher") {
        // Basic teacher listing
        const data = await prisma.teacherProfile.findMany({
            include: {
                user: { select: { email: true, phone: true, isActive: true } },
                assignments: { include: { classRoom: { select: { name: true } } } },
            },
            orderBy: { fullName: "asc" },
        });

        return data.map((t) => ({
            id: t.id,
            "Full Name": t.fullName,
            "Email": t.user?.email,
            "Phone": t.user?.phone,
            "Assigned Classes": t.assignments.map((a) => a.classRoom.name).join(", "),
            "Status": t.user?.isActive ? "ACTIVE" : "INACTIVE",
        }));
    }

    return [];
}
