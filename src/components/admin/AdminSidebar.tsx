"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  Calendar,
  Settings,
  BookOpen,
  FileText,
  CreditCard,
  BarChart3,
  CalendarRange,
  TableProperties,
  Scale,
  Bell,
  Search,
  Briefcase,
  ClipboardCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/students", label: "Students", icon: GraduationCap },
  { href: "/admin/teachers", label: "Teachers", icon: Briefcase },
  { href: "/admin/classes", label: "Classes", icon: BookOpen },
  { href: "/admin/attendance", label: "Attendance", icon: ClipboardCheck },
  { href: "/admin/results", label: "Results", icon: BarChart3 },
  { href: "/admin/fees", label: "Fees", icon: CreditCard },
  { href: "/admin/announcements", label: "Announcements", icon: Bell },
  { href: "/admin/explorer", label: "Data Explorer", icon: Search }, // Added Data Explorer
  { href: "/admin/sessions", label: "Sessions & Terms", icon: CalendarRange },
  { href: "/admin/timetable", label: "Timetable", icon: TableProperties },
  { href: "/admin/grading", label: "Grading System", icon: Scale },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-navy dark:bg-gray-900 text-white flex flex-col shrink-0 sticky top-0 h-screen overflow-y-auto">
      {/* Logo */}
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-primary rounded-full flex items-center justify-center font-bold text-xl">
            F
          </div>
          <div>
            <div className="font-bold text-sm">Fruitful Vines</div>
            <div className="text-xs text-gray-400">Admin Portal</div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active =
            href === "/admin" ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                active
                  ? "bg-primary text-white"
                  : "text-gray-300 hover:bg-white/10 hover:text-white"
              )}
            >
              <Icon size={18} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-white/10 text-xs text-gray-400">
        © {new Date().getFullYear()} Fruitful Vines
      </div>
    </aside>
  );
}
