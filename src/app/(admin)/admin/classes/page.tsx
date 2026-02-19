import { prisma } from "@/lib/prisma";
import type { Metadata } from "next";
import ClassClient from "./ClassClient";

export const metadata: Metadata = { title: "Classes" };

export default async function ClassesPage() {
    const classes = await prisma.classroom.findMany({
        orderBy: {
            name: "asc",
        },
        include: {
            _count: {
                select: { students: true },
            },
        },
    });

    return <ClassClient classes={classes} />;
}
