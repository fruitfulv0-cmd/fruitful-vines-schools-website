import { prisma } from "@/lib/prisma";
import GradingClient from "./GradingClient";
import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Grading Configuration | Admin Portal",
};

export default async function GradingPage() {
    const grades = await prisma.gradeScale.findMany({
        orderBy: { minScore: "desc" },
    });

    return (
        <div className="space-y-6">
            <GradingClient grades={grades} />
        </div>
    );
}
