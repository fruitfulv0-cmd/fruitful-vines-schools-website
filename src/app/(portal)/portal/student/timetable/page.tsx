import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth/config";
import { redirect } from "next/navigation";
import { Metadata } from "next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Clock } from "lucide-react";
import RoleShell from "@/components/portal/RoleShell";

export const metadata: Metadata = {
    title: "My Timetable | Student Portal",
};

export default async function StudentTimetablePage() {
    const session = await auth();
    if (!session || session.user.role !== "student") redirect("/portal/login");

    // Get student's class
    const student = await prisma.studentProfile.findUnique({
        where: { userId: session.user.id },
        include: { classRoom: true },
    });

    if (!student?.classRoom) {
        return <div className="p-8 text-center text-gray-500">You are not assigned to a class.</div>;
    }

    const timetable = await prisma.timetable.findMany({
        where: { classId: student.classRoom.id },
        include: { subject: true },
        orderBy: { startTime: "asc" },
    });

    const days = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"];

    return (
        <RoleShell role="student" title={`Timetable - ${student.classRoom.name}`}>
            <div className="space-y-6">

                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                    {days.map((day) => {
                        const entries = timetable
                            .filter(t => t.dayOfWeek === day)
                            .sort((a, b) => a.startTime.localeCompare(b.startTime));

                        const isToday = new Date().toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase() === day;

                        return (
                            <Card key={day} className={isToday ? "border-primary ring-1 ring-primary" : ""}>
                                <CardHeader className="py-3 bg-gray-50 dark:bg-gray-800/50">
                                    <CardTitle className="text-sm uppercase tracking-wider text-center flex items-center justify-center gap-2">
                                        {day}
                                        {isToday && <Badge variant="default" className="text-[10px] h-4 px-1">Today</Badge>}
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="pt-4 space-y-3">
                                    {entries.length > 0 ? entries.map(entry => (
                                        <div key={entry.id} className="p-3 rounded-lg border bg-white dark:bg-surface-dark shadow-sm">
                                            <div className="text-xs text-gray-500 flex items-center gap-1 mb-1">
                                                <Clock className="w-3 h-3" />
                                                {entry.startTime} - {entry.endTime}
                                            </div>
                                            <div className="font-bold text-sm text-navy dark:text-gray-100">
                                                {entry.subject.name}
                                            </div>
                                        </div>
                                    )) : (
                                        <div className="text-center text-sm text-gray-400 py-4 italic">Free Day</div>
                                    )}
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            </div>
        </RoleShell>
    );
}
