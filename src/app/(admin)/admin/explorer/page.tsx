import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import ExplorerClient from "./ExplorerClient";

export const metadata: Metadata = {
    title: "Data Explorer | Admin",
};

export default async function DataExplorerPage() {
    const classes = await prisma.classroom.findMany({
        select: { id: true, name: true },
        orderBy: { name: "asc" },
    });

    return (
        <div>
            <h1 className="text-2xl font-display font-bold text-text-light dark:text-text-dark mb-2">
                Data Explorer
            </h1>
            <p className="text-muted-light dark:text-muted-dark mb-6">
                Query, filter, and export student and staff data.
            </p>

            <ExplorerClient classes={classes} />
        </div>
    );
}
