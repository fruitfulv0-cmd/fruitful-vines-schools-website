import { auth } from "@/lib/auth/config";
import { redirect } from "next/navigation";
import Link from "next/link";
import { GraduationCap, ClipboardCheck, BarChart3 } from "lucide-react";

export default async function PortalPage() {
  const session = await auth();
  if (!session) redirect("/portal/login");

  const role = session.user.role;

  if (role === "super_admin") {
    redirect("/portal/superadmin");
  }

  if (role === "admin") {
    redirect("/portal/admin");
  }

  if (role === "hod") {
    redirect("/portal/hod");
  }

  if (role === "teacher") {
    redirect("/portal/teacher");
  }

  if (role === "student") {
    redirect("/portal/student");
  }

  if (role === "parent") {
    redirect("/portal/parent");
  }

  const PORTAL_LINKS =
    role === "student"
      ? [
        { href: "/portal/student/attendance", label: "My Attendance", icon: ClipboardCheck },
        { href: "/portal/student/results", label: "Results", icon: BarChart3 },
        { href: "/portal/student/timetable", label: "Timetable", icon: GraduationCap },
      ]
      : role === "parent"
        ? [{ href: "/portal/parent/results", label: "Children Results", icon: BarChart3 }]
        : role === "teacher"
          ? [
            { href: "/portal/teacher", label: "My Classes", icon: GraduationCap },
            { href: "/portal/teacher/attendance", label: "Take Attendance", icon: ClipboardCheck },
            { href: "/portal/teacher/results", label: "Enter Results", icon: BarChart3 },
          ]
          : [];

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary text-white mb-4 text-2xl font-bold">
            F
          </div>
          <h1 className="text-3xl font-display font-bold text-navy dark:text-white mb-2">
            Welcome, {session.user.name}
          </h1>
          <p className="text-muted-light dark:text-muted-dark capitalize">
            Logged in as {role}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-3xl mx-auto">
          {PORTAL_LINKS.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="bg-white dark:bg-surface-dark rounded-2xl p-8 shadow-sm hover:shadow-lg border border-gray-100 dark:border-gray-700 transition-all group text-center"
            >
              <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-primary/20 transition-colors">
                <Icon size={26} className="text-primary" />
              </div>
              <div className="font-semibold text-navy dark:text-white">{label}</div>
            </Link>
          ))}
        </div>

        <div className="text-center mt-8">
          <Link href="/" className="text-sm text-muted-light hover:text-primary transition-colors">
            Go to website
          </Link>
        </div>
      </div>
    </div>
  );
}
