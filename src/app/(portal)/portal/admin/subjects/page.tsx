import { prisma } from "@/lib/prisma";
import type { Metadata } from "next";
import SubjectClient from "./SubjectClient";
import RoleShell from "@/components/portal/RoleShell";
import { requireAuth } from "@/lib/auth/rbac";

export const metadata: Metadata = { title: "Subjects" };

export default async function SubjectsPage() {
    const session = await requireAuth(["admin", "super_admin"]);
    const subjects = await prisma.subject.findMany({
        include: {
            classRoom: {
                select: {
                    id: true,
                    name: true,
                },
            },
        },
        orderBy: [
            { classRoom: { name: 'asc' } },
            { name: 'asc' }
        ]
    });

    const classes = await prisma.classroom.findMany({
        select: {
            id: true,
            name: true,
        },
        orderBy: {
            name: "asc",
        },
    });

    return (
        <RoleShell role={session.user.role} title="Subjects">
            <SubjectClient subjects={subjects} classes={classes} />
        </RoleShell>
    );
}
