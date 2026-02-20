import { prisma } from "@/lib/prisma";
import type { Metadata } from "next";
import ClassClient from "./ClassClient";
import RoleShell from "@/components/portal/RoleShell";
import { requireAuth } from "@/lib/auth/rbac";

export const metadata: Metadata = { title: "Classes" };

export default async function ClassesPage() {
    const session = await requireAuth(["admin", "super_admin"]);
    const classes = await prisma.classroom.findMany({
        orderBy: {
            name: "asc",
        },
        include: {
            _count: {
                select: { students: true },
            },
        },
    });

    return (
        <RoleShell role={session.user.role} title="Classes">
            <ClassClient classes={classes} />
        </RoleShell>
    );
}
