"use client";

import { signOut } from "next-auth/react";
import { LogOut, Bell } from "lucide-react";
import AdminSearch from "./AdminSearch";

interface AdminTopbarProps {
  user: {
    name?: string | null;
    email?: string | null;
  };
}

export default function AdminTopbar({ user }: AdminTopbarProps) {
  return (
    <header className="bg-white dark:bg-surface-dark border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex items-center justify-between">
      <div className="flex-1 max-w-xl mr-auto">
        <AdminSearch />
      </div>
      <div className="flex items-center gap-4">
        <button className="relative p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
          <Bell size={18} className="text-gray-500" />
        </button>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white text-sm font-bold">
            {user.name?.[0] ?? "A"}
          </div>
          <div className="hidden md:block">
            <div className="text-sm font-medium text-text-light dark:text-text-dark">
              {user.name}
            </div>
            <div className="text-xs text-muted-light dark:text-muted-dark">
              {user.email}
            </div>
          </div>
        </div>
        <button
          onClick={() => signOut({ callbackUrl: "/portal/login" })}
          className="p-2 rounded-lg text-gray-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
          title="Sign Out"
        >
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
}
