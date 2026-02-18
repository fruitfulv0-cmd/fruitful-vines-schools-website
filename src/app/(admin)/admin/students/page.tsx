import { query } from "@/lib/db/pool";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Students" };

export default async function StudentsPage() {
  const students = await query<{
    id: string;
    admission_no: string;
    first_name: string;
    last_name: string;
    email: string;
    class_name: string | null;
    enrolled_at: string;
  }>(
    `SELECT s.id, s.admission_no, s.enrolled_at,
            u.first_name, u.last_name, u.email,
            c.name as class_name
     FROM students s
     JOIN users u ON s.user_id = u.id
     LEFT JOIN classes c ON s.class_id = c.id
     ORDER BY u.last_name, u.first_name
     LIMIT 100`
  ).catch(() => []);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-display font-bold text-text-light dark:text-text-dark">
          Students
        </h1>
        <button className="bg-primary hover:bg-primary-light text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
          + Add Student
        </button>
      </div>

      <div className="bg-white dark:bg-surface-dark rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
              <tr>
                {["Adm. No.", "Name", "Email", "Class", "Enrolled"].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-muted-light dark:text-muted-dark uppercase tracking-wider">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {students.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-10 text-muted-light dark:text-muted-dark">
                    No students found.
                  </td>
                </tr>
              ) : (
                students.map((s) => (
                  <tr key={s.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-gray-500">{s.admission_no}</td>
                    <td className="px-4 py-3 font-medium">{s.first_name} {s.last_name}</td>
                    <td className="px-4 py-3 text-muted-light dark:text-muted-dark">{s.email}</td>
                    <td className="px-4 py-3">{s.class_name ?? <span className="text-gray-400">—</span>}</td>
                    <td className="px-4 py-3 text-gray-400">{new Date(s.enrolled_at).toLocaleDateString()}</td>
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
