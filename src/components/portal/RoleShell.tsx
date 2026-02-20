import Link from "next/link";
import type { Role } from "@/lib/auth/rbac";
import { signOut } from "@/lib/auth/config";
import FlashToast from "./FlashToast";

type NavItem = { href: string; label: string };

const NAV_BY_ROLE: Record<Role, NavItem[]> = {
  super_admin: [
    { href: "/portal/superadmin", label: "Dashboard" },
    { href: "/portal/admin/users", label: "Users" },
    { href: "/portal/admin/profiles", label: "Profiles" },
    { href: "/portal/admin/students", label: "Students" },
    { href: "/portal/admin/teachers", label: "Teachers" },
    { href: "/portal/admin/classes", label: "Classes" },
    { href: "/portal/admin/departments", label: "Departments" },
    { href: "/portal/admin/subjects", label: "Subjects" },
    { href: "/portal/admin/sessions", label: "Sessions" },
    { href: "/portal/admin/schedule", label: "Schedule" },
    { href: "/portal/admin/timetable", label: "Timetable" },
    { href: "/portal/admin/grading", label: "Grading" },
    { href: "/portal/admin/explorer", label: "Data Explorer" },
    { href: "/portal/admin/academics", label: "Academics" },
    { href: "/portal/admin/results", label: "Results" },
    { href: "/portal/admin/attendance", label: "Attendance" },
    { href: "/portal/admin/fees", label: "Fees" },
    { href: "/portal/admin/promotions", label: "Promotions" },
    { href: "/portal/admin/activity", label: "Activity" },
    { href: "/portal/admin/archive", label: "Archive" },
    { href: "/portal/admin/documents", label: "Documents" },
    { href: "/portal/admin/registrations", label: "Signup Requests" },
    { href: "/portal/admin/notion", label: "Notion CMS" },
    { href: "/portal/security/2fa", label: "2FA Security" },
    { href: "/portal/admin/announcements", label: "Announcements" },
    { href: "/portal/notifications", label: "Notifications" },
    { href: "/portal/profile", label: "My Profile" },
  ],
  admin: [
    { href: "/portal/admin", label: "Dashboard" },
    { href: "/portal/admin/users", label: "Users" },
    { href: "/portal/admin/profiles", label: "Profiles" },
    { href: "/portal/admin/students", label: "Students" },
    { href: "/portal/admin/teachers", label: "Teachers" },
    { href: "/portal/admin/classes", label: "Classes" },
    { href: "/portal/admin/departments", label: "Departments" },
    { href: "/portal/admin/subjects", label: "Subjects" },
    { href: "/portal/admin/sessions", label: "Sessions" },
    { href: "/portal/admin/schedule", label: "Schedule" },
    { href: "/portal/admin/timetable", label: "Timetable" },
    { href: "/portal/admin/grading", label: "Grading" },
    { href: "/portal/admin/explorer", label: "Data Explorer" },
    { href: "/portal/admin/academics", label: "Academics" },
    { href: "/portal/admin/results", label: "Results" },
    { href: "/portal/admin/attendance", label: "Attendance" },
    { href: "/portal/admin/fees", label: "Fees" },
    { href: "/portal/admin/promotions", label: "Promotions" },
    { href: "/portal/admin/activity", label: "Activity" },
    { href: "/portal/admin/archive", label: "Archive" },
    { href: "/portal/admin/documents", label: "Documents" },
    { href: "/portal/admin/registrations", label: "Signup Requests" },
    { href: "/portal/admin/notion", label: "Notion CMS" },
    { href: "/portal/security/2fa", label: "2FA Security" },
    { href: "/portal/admin/announcements", label: "Announcements" },
    { href: "/portal/notifications", label: "Notifications" },
    { href: "/portal/profile", label: "My Profile" },
  ],
  hod: [
    { href: "/portal/hod", label: "Dashboard" },
    { href: "/portal/hod/results", label: "Results" },
    { href: "/portal/hod/academics", label: "Academics" },
    { href: "/portal/announcements", label: "Announcements" },
    { href: "/portal/notifications", label: "Notifications" },
    { href: "/portal/profile", label: "My Profile" },
    { href: "/portal/schedule", label: "Schedule" },
    { href: "/portal/security/2fa", label: "2FA Security" },
  ],
  teacher: [
    { href: "/portal/teacher/results", label: "Upload Results" },
    { href: "/portal/teacher/documents", label: "Documents" },
    { href: "/portal/announcements", label: "Announcements" },
    { href: "/portal/notifications", label: "Notifications" },
    { href: "/portal/profile", label: "My Profile" },
    { href: "/portal/schedule", label: "Schedule" },
    { href: "/portal/security/2fa", label: "2FA Security" },
  ],
  student: [
    { href: "/portal/student/results", label: "My Results" },
    { href: "/portal/student/subjects", label: "Subjects" },
    { href: "/portal/student/fees", label: "My Fees" },
    { href: "/portal/payment-instructions", label: "Payment Instructions" },
    { href: "/portal/announcements", label: "Announcements" },
    { href: "/portal/notifications", label: "Notifications" },
    { href: "/portal/profile", label: "My Profile" },
    { href: "/portal/student/documents", label: "My Documents" },
    { href: "/portal/schedule", label: "Schedule" },
  ],
  parent: [
    { href: "/portal/parent", label: "Dashboard" },
    { href: "/portal/parent/results", label: "Children Results" },
    { href: "/portal/parent/attendance", label: "Children Attendance" },
    { href: "/portal/parent/fees", label: "Children Fees" },
    { href: "/portal/payment-instructions", label: "Payment Instructions" },
    { href: "/portal/announcements", label: "Announcements" },
    { href: "/portal/notifications", label: "Notifications" },
    { href: "/portal/profile", label: "My Profile" },
    { href: "/portal/schedule", label: "Schedule" },
  ],
};

async function signOutAction() {
  "use server";
  await signOut({ redirectTo: "/portal/login" });
}

export default function RoleShell({
  role,
  title,
  children,
  hideSidebar = false,
}: {
  role: Role;
  title: string;
  children: React.ReactNode;
  hideSidebar?: boolean;
}) {
  const nav = NAV_BY_ROLE[role];

  return (
    <div className="portal-bg min-h-screen">
      <FlashToast />
      <div className="border-b portal-divider bg-white/80 backdrop-blur-sm dark:bg-slate-950/70">
        <div className="w-full px-6 lg:px-12 flex items-center justify-between py-3">
          <div>
            <p className="portal-kicker">Fruitful Vines Schools</p>
            <p className="font-display text-lg font-bold text-navy dark:text-white capitalize">{role} Portal</p>
          </div>
          <form action={signOutAction}>
            <button className="rounded-full border border-navy/20 px-4 py-2 text-sm font-semibold text-navy transition hover:bg-navy/5 dark:border-white/20 dark:text-white dark:hover:bg-white/10">
              Sign Out
            </button>
          </form>
        </div>
      </div>

      <div className="w-full px-6 lg:px-12 py-6">
        <div className={`grid gap-6 ${hideSidebar ? 'lg:grid-cols-1 max-w-4xl mx-auto' : 'lg:grid-cols-[240px_1fr]'}`}>
          {!hideSidebar && (
            <aside className="portal-panel p-4">
              <h2 className="mb-3 font-display text-lg font-bold text-navy dark:text-white capitalize">
                {role} Navigation
              </h2>
              <nav className="space-y-1">
                {nav.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="block rounded-lg px-3 py-2 text-sm font-medium text-navy transition hover:bg-navy/10 dark:text-white dark:hover:bg-white/10"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </aside>
          )}

          <main className="portal-panel p-6">
            <h1 className="mb-6 font-display text-2xl font-bold text-navy dark:text-white">{title}</h1>
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
