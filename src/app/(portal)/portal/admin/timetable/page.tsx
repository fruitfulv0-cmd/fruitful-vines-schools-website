import { prisma } from "@/lib/prisma";
import TimetableAdminClient from "./TimetableAdminClient";
import { Metadata } from "next";
import RoleShell from "@/components/portal/RoleShell";
import { requireAuth } from "@/lib/auth/rbac";

export const metadata: Metadata = {
    title: "Timetable Management | Admin Portal",
};

export default async function TimetablePage() {
    const session = await requireAuth(["admin", "super_admin"]);
    const classes = await prisma.classroom.findMany({
        orderBy: { name: "asc" },
        include: {
            subjects: {
                orderBy: { name: "asc" }
            },
            timetable: {
                include: {
                    subject: true,
                },
            },
        } as any, // Cast to any to bypass stale type definition in editor
    });

    // Serialize data to avoid "Date object" warning in Client Components
    // Explicitly cast to any to avoid inference issues with Prisma includes if necessary, though it should be inferred.
    // The previous error suggested 'subjects' was missing, implying it inferred the basic model.
    const serializedClasses = (classes as any).map((c: any) => ({
        id: c.id,
        name: c.name,
        subjects: c.subjects.map((s: any) => ({ id: s.id, name: s.name })),
        timetable: c.timetable.map((t: any) => ({
            id: t.id,
            dayOfWeek: t.dayOfWeek,
            startTime: t.startTime,
            endTime: t.endTime,
            subject: { id: t.subject.id, name: t.subject.name }
        }))
    }));

    return (
        <RoleShell role={session.user.role} title="Timetable">
            <div className="space-y-6">
                <TimetableAdminClient classes={serializedClasses} />
            </div>
        </RoleShell>
    );
}
