import { prisma } from "@/lib/prisma";
import type { Metadata } from "next";
import TeacherClient from "./TeacherClient";
import RoleShell from "@/components/portal/RoleShell";
import { requireAuth } from "@/lib/auth/rbac";

export const metadata: Metadata = { title: "Teachers" };

export default async function TeachersPage() {
    const session = await requireAuth(["admin", "super_admin"]);
    const teachers = await prisma.teacherProfile.findMany({
        include: {
            user: {
                select: {
                    firstName: true,
                    lastName: true,
                    email: true,
                },
            },
            assignments: {
                include: {
                    classRoom: {
                        select: {
                            name: true,
                        },
                    },
                },
            },
        },
        orderBy: {
            createdAt: "desc",
        },
    });

    return (
        <RoleShell role={session.user.role} title="Teachers">
            <TeacherClient teachers={teachers} />
        </RoleShell>
    );
}
