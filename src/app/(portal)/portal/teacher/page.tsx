import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";
import { BookOpen, Users, ClipboardList } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import PortalTopbar from "@/components/portal/PortalTopbar";

export default async function TeacherDashboard() {
    const session = await auth();

    if (!session?.user || session.user.role !== "teacher") {
        redirect("/portal/login");
    }

    const teacherProfile = await prisma.teacherProfile.findUnique({
        where: { userId: session.user.id },
        include: {
            assignments: {
                include: {
                    classRoom: {
                        include: {
                            _count: {
                                select: { students: true },
                            },
                        },
                    },
                },
            },
        },
    });

    if (!teacherProfile) {
        return (
            <div className="text-center py-20">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                    Teacher Profile Not Found
                </h2>
                <p className="text-gray-500">
                    Please contact the administrator to set up your profile.
                </p>
            </div>
        );
    }

    const totalClasses = teacherProfile.assignments.length;
    const totalStudents = teacherProfile.assignments.reduce(
        (acc, curr) => acc + (curr.classRoom._count?.students || 0),
        0
    );

    return (
        <div>
            <PortalTopbar user={session.user} />

            <h1 className="text-2xl font-display font-bold text-text-light dark:text-text-dark mb-2">
                Welcome, {teacherProfile.fullName}
            </h1>
            <p className="text-muted-light dark:text-muted-dark mb-8">
                Manage your classes and student results
            </p>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white dark:bg-surface-dark p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-primary/10 rounded-xl text-primary">
                            <BookOpen size={24} />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                Assigned Classes
                            </p>
                            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                                {totalClasses}
                            </h3>
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-surface-dark p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400 rounded-xl">
                            <Users size={24} />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                Total Students
                            </p>
                            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                                {totalStudents}
                            </h3>
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-surface-dark p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400 rounded-xl">
                            <ClipboardList size={24} />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                Pending Results
                            </p>
                            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                                -
                            </h3>
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Actions / Assigned Classes */}
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                Your Classes
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {teacherProfile.assignments.map((assignment) => (
                    <Link
                        key={assignment.id}
                        href={`/portal/teacher/classes/${assignment.classRoom.id}`}
                        className="group block bg-white dark:bg-surface-dark p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow"
                    >
                        <div className="flex justify-between items-start mb-4">
                            <div className="p-2 bg-gray-50 dark:bg-gray-800 rounded-lg group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                                <BookOpen size={20} />
                            </div>
                            <span className="text-xs font-medium px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded-full text-gray-600 dark:text-gray-300">
                                {assignment.classRoom.level}
                            </span>
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">
                            {assignment.classRoom.name}
                        </h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            {assignment.classRoom._count?.students || 0} Students
                        </p>
                    </Link>
                ))}

                {teacherProfile.assignments.length === 0 && (
                    <div className="col-span-full py-10 text-center bg-gray-50 dark:bg-gray-800/50 rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
                        <p className="text-gray-500">You have not been assigned to any classes yet.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
