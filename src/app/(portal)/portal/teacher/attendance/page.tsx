import { prisma } from "@/lib/prisma";
import TeacherAttendanceClient from "./TeacherAttendanceClient";
import { auth } from "@/lib/auth/config";
import { redirect } from "next/navigation";
import { Metadata } from "next";
import RoleShell from "@/components/portal/RoleShell";

export const metadata: Metadata = {
    title: "Mark Attendance | Teacher Portal",
};

export default async function TeacherAttendancePage({ searchParams }: { searchParams: Promise<{ date?: string }> }) {
    const session = await auth();
    if (!session || session.user.role !== "teacher") redirect("/portal/login");

    const resolvedParams = await searchParams;
    // Get date from query params or default to today
    const dateStr = resolvedParams.date || new Date().toISOString().split('T')[0];
    const date = new Date(dateStr);

    // Fetch classes assigned to teacher
    const assignments = await prisma.teacherClassAssignment.findMany({
        where: {
            teacherProfile: { userId: session.user.id },
        },
        include: {
            classRoom: {
                include: {
                    subjects: {
                        select: { id: true, name: true },
                        orderBy: { name: "asc" },
                    },
                    students: {
                        orderBy: { fullName: "asc" },
                        // Include attendance for the specific date
                        // Note: Prisma include relation filtering is tricky on top level, 
                        // easier to map or fetch separately. 
                        // But since we want "for each student", let's use a separate query or include strategy.
                    },
                },
            },
        },
    });

    // Since we can't easily filter the included relation by date in the nested query
    // efficiently in one go without raw query or careful syntax, 
    // let's fetch attendance records for this date and map them.

    const classIds = assignments.map(a => a.classRoom.id);

    const attendanceRecords = await prisma.attendanceRecord.findMany({
        where: {
            classId: { in: classIds },
            date: date,
        },
        select: {
            studentProfileId: true,
            status: true,
            subjectId: true,
        },
    });

    // Transform data for client
    const classes = assignments.map((assignment) => ({
        id: assignment.classRoom.id,
        name: assignment.classRoom.name,
        subjects: assignment.classRoom.subjects.map((subject) => ({
            id: subject.id,
            name: subject.name,
        })),
        students: assignment.classRoom.students.map((student) => ({
            id: student.id,
            fullName: student.fullName,
            admissionNumber: student.admissionNumber,
            attendanceRecords: attendanceRecords.filter(
                (r) => r.studentProfileId === student.id
            ),
        })),
    }));

    return (
        <RoleShell role="teacher" title="Class Attendance">
            <div className="space-y-6">
                <TeacherAttendanceClient classes={classes} />
            </div>
        </RoleShell>
    );
}
