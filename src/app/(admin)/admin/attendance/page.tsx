import { query } from "@/lib/db/pool";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Attendance" };

export default async function AttendancePage() {
  const today = new Date().toISOString().split("T")[0];

  const records = await query<{
    id: string;
    student_name: string;
    class_name: string;
    status: string;
    date: string;
  }>(
    `SELECT a.id, a.status, a.date::text,
            u.first_name || ' ' || u.last_name as student_name,
            c.name as class_name
     FROM attendance a
     JOIN students s ON a.student_id = s.id
     JOIN users u ON s.user_id = u.id
     JOIN classes c ON a.class_id = c.id
     WHERE a.date = $1
     ORDER BY c.name, u.last_name`,
    [today]
  ).catch(() => []);

  const statusColors: Record<string, string> = {
    present: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    absent: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    late: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
    excused: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-display font-bold text-text-light dark:text-text-dark">
          Attendance – {today}
        </h1>
        <button className="bg-primary hover:bg-primary-light text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
          + Record Attendance
        </button>
      </div>

      <div className="bg-white dark:bg-surface-dark rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
              <tr>
                {["Student", "Class", "Date", "Status"].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-muted-light dark:text-muted-dark uppercase tracking-wider">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {records.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-10 text-muted-light dark:text-muted-dark">
                    No attendance records for today.
                  </td>
                </tr>
              ) : (
                records.map((r) => (
                  <tr key={r.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <td className="px-4 py-3 font-medium">{r.student_name}</td>
                    <td className="px-4 py-3 text-muted-light dark:text-muted-dark">{r.class_name}</td>
                    <td className="px-4 py-3 text-gray-400">{r.date}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold capitalize ${statusColors[r.status] ?? ""}`}>
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
