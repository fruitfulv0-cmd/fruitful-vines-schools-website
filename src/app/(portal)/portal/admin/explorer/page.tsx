import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import ExplorerClient from "./ExplorerClient";
import RoleShell from "@/components/portal/RoleShell";
import { requireAuth } from "@/lib/auth/rbac";

export const metadata: Metadata = {
    title: "Data Explorer | Admin",
};

export default async function DataExplorerPage() {
    const session = await requireAuth(["admin", "super_admin"]);
    const classes = await prisma.classroom.findMany({
        select: { id: true, name: true },
        orderBy: { name: "asc" },
    });

    return (
        <RoleShell role={session.user.role} title="Data Explorer">
            <p className="text-muted-light dark:text-muted-dark mb-6">
                Query, filter, and export student and staff data.
            </p>
            <ExplorerClient classes={classes} />
        </RoleShell>
    );
}
