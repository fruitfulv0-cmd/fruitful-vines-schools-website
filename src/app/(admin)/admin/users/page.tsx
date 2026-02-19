import type { Metadata } from "next";

export const metadata: Metadata = { title: "Users" };

export default function UsersPage() {
    return (
        <div>
            <h1 className="text-2xl font-display font-bold text-text-light dark:text-text-dark mb-6">
                Users
            </h1>
            <div className="bg-white dark:bg-surface-dark rounded-2xl p-10 shadow-sm border border-gray-100 dark:border-gray-700 text-center">
                <p className="text-muted-light dark:text-muted-dark">
                    Users management module coming soon.
                </p>
            </div>
        </div>
    );
}
