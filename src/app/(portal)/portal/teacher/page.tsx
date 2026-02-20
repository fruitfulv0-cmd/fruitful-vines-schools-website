import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";
import { BookOpen, Users, ClipboardList, GraduationCap, ClipboardCheck, BarChart3 } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import RoleShell from "@/components/portal/RoleShell";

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

    const pendingResultsCount = teacherProfile
        ? await prisma.resultBatchUpload.count({
            where: {
                uploaderUserId: session.user.id,
                status: { in: ["DRAFT", "APPROVED"] },
            },
        })
        : 0;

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

    const PORTAL_LINKS = [
        { href: "/portal/teacher", label: "My Classes", icon: GraduationCap },
        { href: "/portal/teacher/attendance", label: "Take Attendance", icon: ClipboardCheck },
        { href: "/portal/teacher/results", label: "Enter Results", icon: BarChart3 },
    ];

    return (
        <RoleShell role="teacher" title="Dashboard">
            <div className="w-full px-6 lg:px-12 pb-10">

                <h1 className="text-2xl font-display font-bold text-text-light dark:text-text-dark mb-2">
                    Welcome, {teacherProfile.fullName}
                </h1>
                <p className="text-muted-light dark:text-muted-dark mb-8">
                    Manage your classes and student results
                </p>

                {/* Top 3 App-Like Stats */}
                <div className="grid grid-cols-3 gap-4 mb-8">
                    {/* Assigned Classes Tile */}
                    <div className="bg-gradient-to-br from-primary/10 to-primary/5 dark:from-primary/20 dark:to-primary/10 p-5 rounded-2xl border border-primary/20 flex flex-col items-center justify-center text-center shadow-sm">
                        <BookOpen size={28} className="text-primary mb-2" />
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
                            Classes
                        </p>
                        <h3 className="text-xl font-bold text-navy dark:text-white leading-tight">
                            {totalClasses}
                        </h3>
                    </div>

                    {/* Total Students Tile */}
                    <div className="bg-gradient-to-br from-teal-500/10 to-teal-500/5 dark:from-teal-500/20 dark:to-teal-500/10 p-5 rounded-2xl border border-teal-500/20 flex flex-col items-center justify-center text-center shadow-sm">
                        <Users size={28} className="text-teal-600 dark:text-teal-400 mb-2" />
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
                            Students
                        </p>
                        <h3 className="text-xl font-bold text-teal-900 dark:text-teal-50 leading-tight">
                            {totalStudents}
                        </h3>
                    </div>

                    {/* Pending Results Tile */}
                    <div className="bg-gradient-to-br from-amber-500/10 to-amber-500/5 dark:from-amber-500/20 dark:to-amber-500/10 p-5 rounded-2xl border border-amber-500/20 flex flex-col items-center justify-center text-center shadow-sm">
                        <ClipboardList size={28} className="text-amber-600 dark:text-amber-400 mb-2" />
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
                            Pending Results
                        </p>
                        <h3 className="text-xl font-bold text-amber-900 dark:text-amber-50 leading-tight">
                            {pendingResultsCount}
                        </h3>
                    </div>
                </div>

                {/* Quick Navigation Links (App Layout) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                    {PORTAL_LINKS.map(({ href, label, icon: Icon }) => (
                        <Link
                            key={href}
                            href={href}
                            className="bg-white dark:bg-surface-dark rounded-2xl p-6 shadow-sm hover:shadow-lg border border-gray-100 dark:border-gray-700 transition-all group flex flex-col items-center text-center"
                        >
                            <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-primary/20 transition-colors">
                                <Icon size={26} className="text-primary" />
                            </div>
                            <div className="font-semibold text-navy dark:text-white">{label}</div>
                        </Link>
                    ))}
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
        </RoleShell>
    );
}
