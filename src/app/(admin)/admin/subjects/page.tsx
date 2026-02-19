import { prisma } from "@/lib/prisma";
import type { Metadata } from "next";
import SubjectClient from "./SubjectClient";

export const metadata: Metadata = { title: "Subjects" };

export default async function SubjectsPage() {
    const subjects = await prisma.subject.findMany({
        include: {
            classRoom: {
                select: {
                    id: true,
                    name: true,
                },
            },
        },
        orderBy: [
            { classRoom: { name: 'asc' } },
            { name: 'asc' }
        ]
    });

    const classes = await prisma.classroom.findMany({
        select: {
            id: true,
            name: true,
        },
        orderBy: {
            name: "asc",
        },
    });

    return <SubjectClient subjects={subjects} classes={classes} />;
}
