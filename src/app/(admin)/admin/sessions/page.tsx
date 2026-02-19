import { prisma } from "@/lib/prisma";
import SessionClient from "./SessionClient";
import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Manage Sessions & Terms | Admin Portal",
};

export default async function SessionsPage() {
    const sessions = await prisma.academicSession.findMany({
        orderBy: { startDate: "desc" },
        include: {
            terms: {
                orderBy: { startDate: "asc" },
            },
        },
    });

    return (
        <div className="space-y-6">
            <SessionClient sessions={sessions} />
        </div>
    );
}
