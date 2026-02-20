import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";
import { GraduationCap, BookOpen, Clock } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import PortalTopbar from "@/components/portal/PortalTopbar";

export default async function StudentDashboard() {
    const session = await auth();

    if (!session?.user || session.user.role !== "student") {
        redirect("/portal/login");
    }

    const [studentProfile, scholarshipAnnouncements] = await Promise.all([
        prisma.studentProfile.findUnique({
            where: { userId: session.user.id },
            include: {
                user: true,
                classRoom: true,
                results: {
                    orderBy: { createdAt: "desc" },
                    take: 5,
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

    return (
        <div>
            <PortalTopbar user={session.user} />
            <h1 className="text-2xl font-display font-bold text-text-light dark:text-text-dark mb-2">
                Welcome, {studentProfile.user ? studentProfile.user.firstName : "Student"}
            </h1>
            <p className="text-muted-light dark:text-muted-dark mb-8">
                Track your academic progress
            </p>
            <div className="mb-6 flex flex-wrap gap-3">
                <Link href="/portal/student/subjects" className="rounded bg-navy px-3 py-2 text-sm font-semibold text-white">
                    Subject Registration
                </Link>
                <Link href="/portal/student/fees" className="rounded bg-slate-800 px-3 py-2 text-sm font-semibold text-white dark:bg-slate-200 dark:text-slate-900">
                    Fee Evidence
                </Link>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white dark:bg-surface-dark p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-primary/10 rounded-xl text-primary">
                            <GraduationCap size={24} />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                Class
                            </p>
                            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                                {studentProfile.classRoom?.name || "Not Assigned"}
                            </h3>
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-surface-dark p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400 rounded-xl">
                            <BookOpen size={24} />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                Results Available
                            </p>
                            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                                {studentProfile.results.length > 0 ? "Yes" : "No"}
                            </h3>
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-surface-dark p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 rounded-xl">
                            <Clock size={24} />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                Attendance
                            </p>
                            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                                -
                            </h3>
                        </div>
                    </div>
                </div>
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
                        Recent Results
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
                                let grade = "F";
                                const score = Number(result.score);
                                if (score >= 70) grade = "A";
                                else if (score >= 60) grade = "B";
                                else if (score >= 50) grade = "C";
                                else if (score >= 45) grade = "D";
                                else if (score >= 40) grade = "E";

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
    );
}
