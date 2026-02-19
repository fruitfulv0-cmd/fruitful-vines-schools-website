import { prisma } from "@/lib/prisma";
import type { Metadata } from "next";
import TeacherClient from "./TeacherClient";

export const metadata: Metadata = { title: "Teachers" };

export default async function TeachersPage() {
    const teachers = await prisma.teacherProfile.findMany({
        include: {
            user: {
                select: {
                    firstName: true,
                    lastName: true,
                    email: true,
                },
            },
            assignments: {
                include: {
                    classRoom: {
                        select: {
                            name: true,
                        },
                    },
                },
            },
        },
        orderBy: {
            createdAt: "desc",
        },
    });

    return <TeacherClient teachers={teachers} />;
}
