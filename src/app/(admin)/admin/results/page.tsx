import type { Metadata } from "next";

export const metadata: Metadata = { title: "Results" };

export default function ResultsPage() {
    return (
        <div>
            <h1 className="text-2xl font-display font-bold text-text-light dark:text-text-dark mb-6">
                Results
            </h1>
            <div className="bg-white dark:bg-surface-dark rounded-2xl p-10 shadow-sm border border-gray-100 dark:border-gray-700 text-center">
                <p className="text-muted-light dark:text-muted-dark">
                    Results module coming soon.
                </p>
            </div>
        </div>
    );
}
