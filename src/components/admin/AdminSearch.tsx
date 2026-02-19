"use client";

import { useState, useEffect, useRef } from "react";
import { Search, Loader2, User, GraduationCap, Briefcase } from "lucide-react";
import { useRouter } from "next/navigation";
import { searchAdmin } from "@/app/(admin)/admin/actions";
import Link from "next/link";

export default function AdminSearch() {
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [open, setOpen] = useState(false);
    const router = useRouter();
    const wrapperRef = useRef<HTMLDivElement>(null);

    // Debounce search
    useEffect(() => {
        const timer = setTimeout(async () => {
            if (query.length >= 2) {
                setLoading(true);
                const res = await searchAdmin(query);
                setResults(res);
                setLoading(false);
                setOpen(true);
            } else {
                setResults(null);
                setOpen(false);
            }
        }, 300);

        return () => clearTimeout(timer);
    }, [query]);

    // Click outside to close
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <div className="relative w-full max-w-md" ref={wrapperRef}>
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                    type="text"
                    placeholder="Search students, teachers, users..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onFocus={() => { if (results) setOpen(true); }}
                    className="w-full pl-10 pr-4 py-2 text-sm bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                />
                {loading && (
                    <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 text-primary h-4 w-4 animate-spin" />
                )}
            </div>

            {open && results && (
                <div className="absolute top-full left-0 w-full mt-2 bg-white dark:bg-surface-dark rounded-xl shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden z-50 max-h-[80vh] overflow-y-auto">
                    {(!results.students.length && !results.teachers.length && !results.users.length) ? (
                        <div className="p-4 text-center text-sm text-gray-500">No results found.</div>
                    ) : (
                        <div className="py-2">
                            {results.students.length > 0 && (
                                <div className="mb-2">
                                    <h3 className="px-4 py-1 text-xs font-semibold text-gray-500 uppercase tracking-wider">Students</h3>
                                    {results.students.map((student: any) => (
                                        <Link
                                            key={student.id}
                                            href={`/admin/students/${student.id}`}
                                            onClick={() => setOpen(false)}
                                            className="flex items-center gap-3 px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                                        >
                                            <div className="p-1.5 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-md">
                                                <GraduationCap size={16} />
                                            </div>
                                            <div>
                                                <div className="text-sm font-medium text-gray-900 dark:text-white">{student.fullName}</div>
                                                <div className="text-xs text-gray-500">{student.admissionNumber} • {student.classRoom?.name}</div>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            )}

                            {results.teachers.length > 0 && (
                                <div className="mb-2">
                                    <h3 className="px-4 py-1 text-xs font-semibold text-gray-500 uppercase tracking-wider">Teachers</h3>
                                    {results.teachers.map((teacher: any) => (
                                        <Link
                                            key={teacher.id}
                                            href={`/admin/teachers/${teacher.id}`}
                                            onClick={() => setOpen(false)}
                                            className="flex items-center gap-3 px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                                        >
                                            <div className="p-1.5 bg-green-100 dark:bg-green-900/30 text-green-600 rounded-md">
                                                <Briefcase size={16} />
                                            </div>
                                            <div>
                                                <div className="text-sm font-medium text-gray-900 dark:text-white">{teacher.fullName}</div>
                                                <div className="text-xs text-gray-500">Teacher Profile</div>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            )}

                            {results.users.length > 0 && (
                                <div>
                                    <h3 className="px-4 py-1 text-xs font-semibold text-gray-500 uppercase tracking-wider">System Users</h3>
                                    {results.users.map((user: any) => (
                                        <Link
                                            key={user.id}
                                            href={`/admin/users/${user.id}`}
                                            onClick={() => setOpen(false)}
                                            className="flex items-center gap-3 px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                                        >
                                            <div className="p-1.5 bg-purple-100 dark:bg-purple-900/30 text-purple-600 rounded-md">
                                                <User size={16} />
                                            </div>
                                            <div>
                                                <div className="text-sm font-medium text-gray-900 dark:text-white">{user.firstName} {user.lastName}</div>
                                                <div className="text-xs text-gray-500">{user.email} • {user.role}</div>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
