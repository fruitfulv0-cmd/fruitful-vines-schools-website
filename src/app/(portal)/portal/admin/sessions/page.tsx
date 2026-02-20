import { prisma } from "@/lib/prisma";
import SessionClient from "./SessionClient";
import { Metadata } from "next";
import RoleShell from "@/components/portal/RoleShell";
import { requireAuth } from "@/lib/auth/rbac";

export const metadata: Metadata = {
    title: "Manage Sessions & Terms | Admin Portal",
};

export default async function SessionsPage() {
    const session = await requireAuth(["admin", "super_admin"]);
    const sessions = await prisma.academicSession.findMany({
        orderBy: { startDate: "desc" },
        include: {
            terms: {
                orderBy: { startDate: "asc" },
            },
        },
    });

    return (
        <RoleShell role={session.user.role} title="Sessions & Terms">
            <div className="space-y-6">
                <SessionClient sessions={sessions} />
            </div>
        </RoleShell>
    );
}
