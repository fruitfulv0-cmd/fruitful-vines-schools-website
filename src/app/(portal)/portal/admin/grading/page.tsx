import { prisma } from "@/lib/prisma";
import GradingClient from "./GradingClient";
import { Metadata } from "next";
import RoleShell from "@/components/portal/RoleShell";
import { requireAuth } from "@/lib/auth/rbac";

export const metadata: Metadata = {
    title: "Grading Configuration | Admin Portal",
};

export default async function GradingPage() {
    const session = await requireAuth(["admin", "super_admin"]);
    const grades = await prisma.gradeScale.findMany({
        orderBy: { minScore: "desc" },
    });

    return (
        <RoleShell role={session.user.role} title="Grading System">
            <div className="space-y-6">
                <GradingClient grades={grades} />
            </div>
        </RoleShell>
    );
}
