import { prisma } from "@/lib/prisma";
import { Users, GraduationCap, Briefcase, CreditCard } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Dashboard" };

async function getStats() {
  try {
    const [studentCount, teacherCount, userCount] = await Promise.all([
      prisma.studentProfile.count(),
      prisma.teacherProfile.count(),
      prisma.user.count({ where: { isActive: true } }),
    ]);

    return {
      students: studentCount,
      teachers: teacherCount,
      users: userCount,
      revenue: 0, // Payment model not yet implemented in Schema
    };
  } catch (error) {
    console.error("Failed to fetch admin stats:", error);
    return { students: 0, teachers: 0, users: 0, revenue: 0 };
  }
}

export default async function AdminDashboardPage() {
  const stats = await getStats();

  const STAT_CARDS = [
    { label: "Total Students", value: stats.students, icon: GraduationCap, color: "bg-blue-500" },
    { label: "Total Teachers", value: stats.teachers, icon: Briefcase, color: "bg-emerald-500" },
    { label: "Active Users", value: stats.users, icon: Users, color: "bg-purple-500" },
    {
      label: "Revenue (30d)",
      value: `₦${stats.revenue.toLocaleString()}`,
      icon: CreditCard,
      color: "bg-amber-500",
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-display font-bold text-text-light dark:text-text-dark mb-6">
        Dashboard
      </h1>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 mb-10">
        {STAT_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white dark:bg-surface-dark rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 flex items-center gap-4"
            >
              <div className={`${card.color} w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0`}>
                <Icon size={22} className="text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold text-text-light dark:text-text-dark">
                  {card.value}
                </div>
                <div className="text-sm text-muted-light dark:text-muted-dark">{card.label}</div>
              </div>
            </div>
          );
        })}
      </div>

      <p className="text-sm text-muted-light dark:text-muted-dark">
        Welcome to the Fruitful Vines admin portal. Use the sidebar to navigate.
      </p>
    </div>
  );
}
