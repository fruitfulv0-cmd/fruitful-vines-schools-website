import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";
import { BookOpen, Users, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { redirect, notFound } from "next/navigation";

export default async function TeacherClassDetails({
    params,
}: {
    params: Promise<{ classId: string }>;
}) {
    const session = await auth();
    if (!session?.user || session.user.role !== "teacher") {
        redirect("/portal/login");
    }

    const { classId } = await params;

    // Verify teacher has access to this class
    const assignment = await prisma.teacherClassAssignment.findFirst({
        where: {
            classId: classId,
            teacherProfile: {
                userId: session.user.id,
            },
        },
    });

    if (!assignment) {
        redirect("/portal/teacher"); // Or unauthorized
    }

    const classRoom = await prisma.classroom.findUnique({
        where: { id: classId },
        include: {
            students: {
                include: {
                    user: true,
                },
                orderBy: {
                    user: { lastName: "asc" },
                },
            },
            subjects: {
                orderBy: { name: "asc" },
            },
        },
    });

    if (!classRoom) {
        notFound();
    }

    return (
        <div>
            <div className="mb-6">
                <Link
                    href="/portal/teacher"
                    className="inline-flex items-center text-sm text-gray-500 hover:text-primary transition-colors mb-2"
                >
                    <ArrowLeft size={16} className="mr-1" />
                    Back to Dashboard
                </Link>
                <h1 className="text-2xl font-display font-bold text-text-light dark:text-text-dark">
                    {classRoom.name}
                </h1>
                <p className="text-muted-light dark:text-muted-dark">
                    {classRoom.students.length} Students • {classRoom.subjects.length} Subjects
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Subjects (Actionable) */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white dark:bg-surface-dark rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                            <BookOpen size={20} className="text-primary" />
                            Subjects & Results
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {classRoom.subjects.map((subject) => (
                                <Link
                                    key={subject.id}
                                    href={`/portal/teacher/classes/${classId}/subjects/${subject.id}`}
                                    className="block p-4 rounded-xl border border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                                >
                                    <h3 className="font-semibold text-gray-900 dark:text-white">
                                        {subject.name}
                                    </h3>
                                    <p className="text-sm text-primary mt-1">Enter Results →</p>
                                </Link>
                            ))}
                            {classRoom.subjects.length === 0 && (
                                <p className="text-gray-500 col-span-2 text-center py-4">No subjects found for this class.</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Column: Students List (Read Only) */}
                <div className="lg:col-span-1">
                    <div className="bg-white dark:bg-surface-dark rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                            <Users size={20} className="text-green-600" />
                            Students
                        </h2>
                        <div className="space-y-3">
                            {classRoom.students.map((student, index) => (
                                <div
                                    key={student.id}
                                    className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-800/50"
                                >
                                    <div className="flex items-center gap-3">
                                        <span className="text-xs font-mono text-gray-400 w-6">
                                            {index + 1}
                                        </span>
                                        <div>
                                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                                                {student.user.lastName} {student.user.firstName}
                                            </p>
                                            <p className="text-xs text-gray-500">
                                                {student.admissionNumber}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                            {classRoom.students.length === 0 && (
                                <p className="text-gray-500 text-center py-4">No students enrolled.</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
