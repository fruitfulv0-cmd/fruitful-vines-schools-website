import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
    const session = await auth();
    if (!session || session.user.role !== "teacher") {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const classId = searchParams.get("classId");
    const subjectId = searchParams.get("subjectId");

    if (!classId) {
        return new NextResponse("Class ID is required", { status: 400 });
    }
    if (!subjectId) {
        return new NextResponse("Subject ID is required", { status: 400 });
    }

    // Verify teacher assignment
    const assignment = await prisma.teacherClassAssignment.findFirst({
        where: {
            teacherProfile: { userId: session.user.id },
            classId: classId,
            subjectId: subjectId,
        },
    });

    if (!assignment) {
        return new NextResponse("Forbidden: You are not assigned to this class", { status: 403 });
    }

    const students = await prisma.studentProfile.findMany({
        where: { classId: classId },
        orderBy: { fullName: "asc" },
        select: { fullName: true, admissionNumber: true },
    });

    const headers = ["Student Name", "Admission Number", "Status (PRESENT/ABSENT/LATE/EXCUSED)", "Date (YYYY-MM-DD)"];
    const today = new Date().toISOString().split("T")[0];

    const rows = students.map((s) => {
        // Escape names that might contain commas
        const name = s.fullName.includes(",") ? `"${s.fullName}"` : s.fullName;
        return `${name},${s.admissionNumber},PRESENT,${today}`;
    });

    const csvContent = [headers.join(","), ...rows].join("\n");

    return new NextResponse(csvContent, {
        headers: {
            "Content-Type": "text/csv",
            "Content-Disposition": `attachment; filename="attendance_template_${classId}_${today}.csv"`,
        },
    });
}
