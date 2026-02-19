"use client";

import { signOut } from "next-auth/react";
import { LogOut, User } from "lucide-react";

interface PortalTopbarProps {
    user: {
        name?: string | null;
        email?: string | null;
        role?: string | null;
    };
}

export default function PortalTopbar({ user }: PortalTopbarProps) {
    return (
        <header className="bg-white dark:bg-surface-dark border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex items-center justify-between mb-6 rounded-2xl shadow-sm">
            <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                    {user.name?.[0] ?? "U"}
                </div>
                <div className="hidden md:block">
                    <div className="text-sm font-bold text-navy dark:text-white leading-tight">
                        {user.name}
                    </div>
                    <div className="text-xs text-muted-light dark:text-muted-dark capitalize">
                        {user.role} Portal
                    </div>
                </div>
            </div>

            <button
                onClick={() => signOut({ callbackUrl: "/portal/login" })}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:text-red-600 hover:bg-red-50 dark:text-gray-300 dark:hover:bg-red-900/20 transition-colors"
            >
                <LogOut size={16} />
                <span>Sign Out</span>
            </button>
        </header>
    );
}
