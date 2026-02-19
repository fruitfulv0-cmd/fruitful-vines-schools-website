import Link from "next/link";
import type { Role } from "@/lib/auth/rbac";
import { signOut } from "@/lib/auth/config";
import FlashToast from "./FlashToast";

type NavItem = { href: string; label: string };

const NAV_BY_ROLE: Record<Role, NavItem[]> = {
  admin: [
    { href: "/admin", label: "Dashboard" },
    { href: "/admin/users", label: "Users" },
    { href: "/admin/profiles", label: "Profiles" },
    { href: "/admin/academics", label: "Academics" },
    { href: "/admin/announcements", label: "Announcements" },
  ],
  teacher: [{ href: "/portal/teacher/results", label: "Upload Results" }],
  student: [{ href: "/portal/student/results", label: "My Results" }],
  parent: [{ href: "/portal/parent/results", label: "Children Results" }],
};

async function signOutAction() {
  "use server";
  await signOut({ redirectTo: "/portal/login" });
}

export default function RoleShell({
  role,
  title,
  children,
}: {
  role: Role;
  title: string;
  children: React.ReactNode;
}) {
  const nav = NAV_BY_ROLE[role];

  return (
    <div className="portal-bg min-h-screen">
      <FlashToast />
      <div className="border-b portal-divider bg-white/80 backdrop-blur-sm dark:bg-slate-950/70">
        <div className="section-shell flex items-center justify-between py-3">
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

      <div className="section-shell py-6">
        <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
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

          <main className="portal-panel p-6">
            <h1 className="mb-6 font-display text-2xl font-bold text-navy dark:text-white">{title}</h1>
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
