import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ResultsEntryClient from "./ResultsEntryClient";

export default async function SubjectResultsPage({
    params,
}: {
    params: Promise<{ classId: string; subjectId: string }>;
}) {
    const session = await auth();
    if (!session?.user || session.user.role !== "teacher") {
        redirect("/portal/login");
    }

    const { classId, subjectId } = await params;

    // Verify access
    const assignment = await prisma.teacherClassAssignment.findFirst({
        where: {
            classId: classId,
            teacherProfile: {
                userId: session.user.id,
            },
        },
    });

    if (!assignment) {
        redirect("/portal/teacher");
    }

    // Fetch subject details
    const subject = await prisma.subject.findUnique({
        where: { id: subjectId },
    });

    if (!subject) notFound();

    // Fetch active term (session that contains now)
    // If no session exists for now, try to get the latest one
    const now = new Date();

    // Try to find current active term first
    let term = await prisma.term.findFirst({
        where: {
            startDate: { lte: now },
            endDate: { gte: now },
        },
        include: {
            session: true
        },
        orderBy: {
            endDate: 'desc'
        }
    });

    // Fallback: Latest term of the latest session
    if (!term) {
        term = await prisma.term.findFirst({
            orderBy: {
                endDate: 'desc' // Latest term
            },
            include: {
                session: true
            }
        });
    }

    // Fetch students in the class
    const students = await prisma.studentProfile.findMany({
        where: { classId: classId },
        include: {
            user: {
                select: { firstName: true, lastName: true }
            },
            // Fetch existing result for this subject/term if available
            results: term ? {
                where: {
                    subjectId: subjectId,
                    termId: term.id,
                    sessionId: term.session.id
                },
                take: 1
            } : false
        },
        orderBy: {
            user: { lastName: 'asc' }
        }
    });

    // Transform data for client
    const transformedStudents = students.map(s => ({
        id: s.id,
        admissionNumber: s.admissionNumber,
        firstName: s.user.firstName,
        lastName: s.user.lastName,
        result: s.results?.[0] ? { score: Number(s.results[0].score) } : null
    }));

    // Fetch all terms to pass to client if we want a selector (simplifying for now)
    const allTerms = await prisma.term.findMany({
        orderBy: { endDate: 'desc' },
        take: 5,
        include: { session: true }
    });


    return (
        <div className="max-w-5xl mx-auto">
            <div className="mb-6">
                <Link
                    href={`/portal/teacher/classes/${classId}`}
                    className="inline-flex items-center text-sm text-gray-500 hover:text-primary transition-colors mb-2"
                >
                    <ArrowLeft size={16} className="mr-1" />
                    Back to Class
                </Link>
                <h1 className="text-2xl font-display font-bold text-text-light dark:text-text-dark">
                    {subject.name} Results
                </h1>
                <p className="text-muted-light dark:text-muted-dark">
                    Enter results for {students.length} students
                </p>
            </div>

            <ResultsEntryClient
                students={transformedStudents}
                classId={classId}
                subjectId={subjectId}
                currentTerm={term}
                allTerms={allTerms} // Pass minimal data
            />
        </div>
    );
}
