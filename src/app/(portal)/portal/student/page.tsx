import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";
import { GraduationCap, BookOpen, Clock, ClipboardCheck, BarChart3 } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import PortalTopbar from "@/components/portal/PortalTopbar";
import { calculateResultTotal, getActiveAcademicContext, getGradeScale, resolveGrade } from "@/lib/portal/results";

export default async function StudentDashboard() {
    const session = await auth();

    if (!session?.user || session.user.role !== "student") {
        redirect("/portal/login");
    }

    const [{ session: activeSession, term: activeTerm }, gradeScale] = await Promise.all([
        getActiveAcademicContext(),
        getGradeScale(),
    ]);

    const [studentProfile, scholarshipAnnouncements] = await Promise.all([
        prisma.studentProfile.findUnique({
            where: { userId: session.user.id },
            include: {
                user: true,
                classRoom: true,
                results: {
                    where: {
                        ...(activeSession?.id ? { sessionId: activeSession.id } : {}),
                        ...(activeTerm?.id ? { termId: activeTerm.id } : {}),
                        OR: [{ batchUploadId: null }, { batchUpload: { status: "PUBLISHED" } }],
                    },
                    orderBy: { createdAt: "desc" },
                    take: 8,
                    include: {
                        subject: true,
                    },
                },
            },
        }),
        prisma.announcement.findMany({
            where: { category: "SCHOLARSHIP" },
            orderBy: { createdAt: "desc" },
            take: 3,
        }),
    ]);

    // Calculate Attendance Rate
    let attendanceRate = "-";
    if (studentProfile) {
        const totalAttendance = await prisma.attendanceRecord.count({
            where: { studentProfileId: studentProfile.id }
        });
        const presentAttendance = await prisma.attendanceRecord.count({
            where: { studentProfileId: studentProfile.id, status: { in: ["PRESENT", "LATE"] } }
        });
        if (totalAttendance > 0) {
            attendanceRate = `${Math.round((presentAttendance / totalAttendance) * 100)}%`;
        }
    }

    // Calculate Class Position (Rank based on overall average score in current class)
    let classPosition = "-";
    if (studentProfile?.classId && activeSession?.id && activeTerm?.id) {
        // Find all students in the same class and their average results
        const classStudents = await prisma.studentProfile.findMany({
            where: { classId: studentProfile.classId },
            include: {
                results: {
                    where: {
                        sessionId: activeSession.id,
                        termId: activeTerm.id,
                        OR: [{ batchUploadId: null }, { batchUpload: { status: "PUBLISHED" } }],
                    },
                    select: {
                        score: true,
                        firstTest: true,
                        midTermTest: true,
                        project: true,
                        examScore: true,
                    },
                }
            }
        });

        const studentAverages = classStudents.map(student => {
            const totalScore = student.results.reduce((sum, r) => sum + calculateResultTotal(r), 0);
            const average = student.results.length > 0 ? totalScore / student.results.length : 0;
            return { id: student.id, average };
        });

        // Sort descending by average score
        studentAverages.sort((a, b) => b.average - a.average);

        // Find current student's rank
        const rankIndex = studentAverages.findIndex(s => s.id === studentProfile.id);
        if (rankIndex !== -1 && studentAverages[rankIndex].average > 0) {
            const rank = rankIndex + 1;
            // Add ordinal suffix
            const suffix = ["st", "nd", "rd"][((rank + 90) % 100 - 10) % 10 - 1] || "th";
            classPosition = `${rank}${suffix}`;
        } else if (studentAverages[rankIndex]?.average === 0) {
            classPosition = "N/A"; // No results yet
        }
    }

    if (!studentProfile) {
        return (
            <div className="text-center py-20">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                    Student Profile Not Found
                </h2>
                <p className="text-gray-500">
                    Please contact the administrator to set up your profile.
                </p>
            </div>
        );
    }

    const PORTAL_LINKS = [
        { href: "/portal/student/attendance", label: "My Attendance", icon: ClipboardCheck },
        { href: "/portal/student/results", label: "Results", icon: BarChart3 },
        { href: "/portal/student/timetable", label: "Timetable", icon: GraduationCap },
    ];

    return (
        <div>
            <PortalTopbar user={session.user} />
            <div className="w-full px-6 lg:px-12 pb-10">
                <h1 className="text-2xl font-display font-bold text-text-light dark:text-text-dark mb-2">
                    Welcome, {studentProfile.user ? studentProfile.user.firstName : "Student"}
                </h1>
                <p className="text-muted-light dark:text-muted-dark mb-8">
                    Track your academic progress
                </p>

                {/* Top 3 App-Like Stats */}
                <div className="grid grid-cols-3 gap-4 mb-8">
                    {/* Class Tile */}
                    <div className="bg-gradient-to-br from-primary/10 to-primary/5 dark:from-primary/20 dark:to-primary/10 p-5 rounded-2xl border border-primary/20 flex flex-col items-center justify-center text-center shadow-sm">
                        <GraduationCap size={28} className="text-primary mb-2" />
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
                            Class
                        </p>
                        <h3 className="text-xl font-bold text-navy dark:text-white leading-tight">
                            {studentProfile.classRoom?.name || "Unassigned"}
                        </h3>
                    </div>

                    {/* Attendance Tile */}
                    <div className="bg-gradient-to-br from-teal-500/10 to-teal-500/5 dark:from-teal-500/20 dark:to-teal-500/10 p-5 rounded-2xl border border-teal-500/20 flex flex-col items-center justify-center text-center shadow-sm">
                        <Clock size={28} className="text-teal-600 dark:text-teal-400 mb-2" />
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
                            Attendance
                        </p>
                        <h3 className="text-xl font-bold text-teal-900 dark:text-teal-50 leading-tight">
                            {attendanceRate}
                        </h3>
                    </div>

                    {/* Position Tile */}
                    <div className="bg-gradient-to-br from-amber-500/10 to-amber-500/5 dark:from-amber-500/20 dark:to-amber-500/10 p-5 rounded-2xl border border-amber-500/20 flex flex-col items-center justify-center text-center shadow-sm">
                        <BarChart3 size={28} className="text-amber-600 dark:text-amber-400 mb-2" />
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
                            Position {activeTerm ? `(${activeTerm.name})` : ""}
                        </p>
                        <h3 className="text-xl font-bold text-amber-900 dark:text-amber-50 leading-tight">
                            {classPosition}
                        </h3>
                    </div>
                </div>

                {/* Quick Navigation Links (App Layout) */}
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 mb-8">
                    <Link
                        href="/portal/student/attendance"
                        className="bg-white dark:bg-surface-dark rounded-2xl p-4 shadow-sm hover:shadow-md border border-gray-100 dark:border-gray-700 transition-all group flex flex-col items-center text-center"
                    >
                        <div className="w-12 h-12 bg-teal-50 dark:bg-teal-900/30 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                            <ClipboardCheck size={24} className="text-teal-600 dark:text-teal-400" />
                        </div>
                        <span className="text-sm font-semibold text-navy dark:text-white">Attendance</span>
                    </Link>

                    <Link
                        href="/portal/student/results"
                        className="bg-white dark:bg-surface-dark rounded-2xl p-4 shadow-sm hover:shadow-md border border-gray-100 dark:border-gray-700 transition-all group flex flex-col items-center text-center"
                    >
                        <div className="w-12 h-12 bg-amber-50 dark:bg-amber-900/30 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                            <BarChart3 size={24} className="text-amber-600 dark:text-amber-400" />
                        </div>
                        <span className="text-sm font-semibold text-navy dark:text-white">Results</span>
                    </Link>

                    <Link
                        href="/portal/student/timetable"
                        className="bg-white dark:bg-surface-dark rounded-2xl p-4 shadow-sm hover:shadow-md border border-gray-100 dark:border-gray-700 transition-all group flex flex-col items-center text-center"
                    >
                        <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                            <Clock size={24} className="text-primary" />
                        </div>
                        <span className="text-sm font-semibold text-navy dark:text-white">Timetable</span>
                    </Link>

                    <Link
                        href="/portal/student/subjects"
                        className="bg-white dark:bg-surface-dark rounded-2xl p-4 shadow-sm hover:shadow-md border border-gray-100 dark:border-gray-700 transition-all group flex flex-col items-center text-center"
                    >
                        <div className="w-12 h-12 bg-purple-50 dark:bg-purple-900/30 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                            <BookOpen size={24} className="text-purple-600 dark:text-purple-400" />
                        </div>
                        <span className="text-sm font-semibold text-navy dark:text-white">Subjects</span>
                    </Link>

                    <Link
                        href="/portal/student/fees"
                        className="bg-white dark:bg-surface-dark rounded-2xl p-4 shadow-sm hover:shadow-md border border-gray-100 dark:border-gray-700 transition-all group flex flex-col items-center text-center md:col-span-4 lg:col-span-1"
                    >
                        <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                            <span className="text-slate-600 dark:text-slate-300 font-bold text-lg">₦</span>
                        </div>
                        <span className="text-sm font-semibold text-navy dark:text-white">Fees</span>
                    </Link>
                </div>

                <div className="mb-8 rounded-2xl border border-amber-200 bg-amber-50 p-5 dark:border-amber-500/40 dark:bg-amber-950/20">
                    <h2 className="text-lg font-bold text-amber-900 dark:text-amber-200">Scholarship Opportunities</h2>
                    <ul className="mt-2 space-y-2 text-sm text-amber-900 dark:text-amber-100">
                        {scholarshipAnnouncements.map((announcement) => (
                            <li key={announcement.id}>
                                <span className="font-semibold">{announcement.title}</span>: {announcement.body}
                            </li>
                        ))}
                        {scholarshipAnnouncements.length === 0 && (
                            <li>No scholarship announcements at the moment.</li>
                        )}
                    </ul>
                </div>

                {/* Recent Results */}
                <div className="bg-white dark:bg-surface-dark rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                            Recent Results {activeTerm ? `(${activeTerm.name})` : ""}
                        </h2>
                        <Link href="/portal/student/results" className="text-primary hover:underline text-sm font-medium">
                            View All Results
                        </Link>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                                <tr>
                                    <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-white">Subject</th>
                                    <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-white">Score</th>
                                    <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-white">Grade</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                {studentProfile.results.map((result) => {
                                    const score = calculateResultTotal(result);
                                    const grade = resolveGrade({ score, scale: gradeScale }).grade;

                                    return (
                                        <tr key={result.id}>
                                            <td className="py-3 px-4 text-gray-900 dark:text-white">{result.subject.name}</td>
                                            <td className="py-3 px-4 text-gray-900 dark:text-white">{score}</td>
                                            <td className="py-3 px-4">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${grade === 'A' ? 'bg-green-100 text-green-800' :
                                                    grade === 'B' ? 'bg-blue-100 text-blue-800' :
                                                        grade === 'C' ? 'bg-yellow-100 text-yellow-800' :
                                                            grade === 'F' ? 'bg-red-100 text-red-800' :
                                                                'bg-gray-100 text-gray-800'
                                                    }`}>
                                                    {grade}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })}
                                {studentProfile.results.length === 0 && (
                                    <tr>
                                        <td colSpan={3} className="text-center py-6 text-gray-500">No results found available yet.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
