import { Calendar, FileText } from "lucide-react";
import RoleShell from "@/components/portal/RoleShell";
import { requireRole } from "@/lib/auth/rbac";
import { getResultsForStudent } from "@/lib/portal/results";
import { prisma } from "@/lib/prisma";

type TermGroup = {
  key: string;
  sessionName: string;
  termName: string;
  rows: Awaited<ReturnType<typeof getResultsForStudent>>["rows"];
};

export default async function StudentResultsPage() {
  const session = await requireRole("student");
  const student = await prisma.studentProfile.findUnique({
    where: { userId: session.user.id },
    select: { id: true },
  });

  if (!student) {
    return (
      <RoleShell role="student" title="My Results">
        <p className="text-sm text-muted-light dark:text-gray-300">Student profile not found. Contact admin.</p>
      </RoleShell>
    );
  }

  const { rows } = await getResultsForStudent({
    studentProfileId: student.id,
  });

  const groupedByTerm = new Map<string, TermGroup>();
  for (const row of rows) {
    const key = `${row.sessionId}:${row.termId}`;
    if (!groupedByTerm.has(key)) {
      groupedByTerm.set(key, {
        key,
        sessionName: row.session.name,
        termName: row.term.name,
        rows: [],
      });
    }
    groupedByTerm.get(key)!.rows.push(row);
  }

  const termGroups = Array.from(groupedByTerm.values()).sort((a, b) => {
    const aDate = a.rows[0]?.term.startDate ? new Date(a.rows[0].term.startDate).getTime() : 0;
    const bDate = b.rows[0]?.term.startDate ? new Date(b.rows[0].term.startDate).getTime() : 0;
    return bDate - aDate;
  });

  return (
    <RoleShell role="student" title="My Results">
      <div className="max-w-6xl mx-auto">
        <p className="text-muted-light dark:text-muted-dark mb-8">Published academic performance by term.</p>

        <div className="space-y-8">
          {termGroups.map((group) => {
            const totalScore = group.rows.reduce((sum, row) => sum + row.totalScore, 0);
            const average = group.rows.length > 0 ? totalScore / group.rows.length : 0;
            return (
              <section key={group.key} className="space-y-4">
                <h2 className="text-xl font-bold text-gray-400 border-b border-gray-200 dark:border-gray-700 pb-2 flex items-center gap-2">
                  <Calendar size={20} />
                  {group.sessionName} · {group.termName}
                </h2>
                <div className="bg-white dark:bg-surface-dark rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                  <div className="bg-gray-50 dark:bg-gray-800/50 px-6 py-4 flex justify-between items-center border-b border-gray-100 dark:border-gray-700">
                    <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                      <FileText size={18} className="text-primary" />
                      CA + Exam Breakdown
                    </h3>
                    <div className="text-sm">
                      <span className="text-gray-500 mr-2">Average:</span>
                      <span className="font-bold text-gray-900 dark:text-white bg-white dark:bg-gray-700 px-2 py-1 rounded-md shadow-sm">
                        {average.toFixed(2)}%
                      </span>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-white dark:bg-surface-dark border-b border-gray-100 dark:border-gray-700">
                          <th className="text-left py-3 px-4 font-semibold text-gray-500">Subject</th>
                          <th className="text-center py-3 px-4 font-semibold text-gray-500">1st (10)</th>
                          <th className="text-center py-3 px-4 font-semibold text-gray-500">Mid (10)</th>
                          <th className="text-center py-3 px-4 font-semibold text-gray-500">Project (10)</th>
                          <th className="text-center py-3 px-4 font-semibold text-gray-500">Exam (70)</th>
                          <th className="text-center py-3 px-4 font-semibold text-gray-500">Total</th>
                          <th className="text-center py-3 px-4 font-semibold text-gray-500">Grade</th>
                          <th className="text-center py-3 px-4 font-semibold text-gray-500">Remark</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                        {group.rows.map((row) => (
                          <tr key={row.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                            <td className="py-3 px-4 font-medium text-gray-900 dark:text-white">{row.subject.name}</td>
                            <td className="py-3 px-4 text-center">{row.firstTest !== null ? Number(row.firstTest).toFixed(2) : "-"}</td>
                            <td className="py-3 px-4 text-center">{row.midTermTest !== null ? Number(row.midTermTest).toFixed(2) : "-"}</td>
                            <td className="py-3 px-4 text-center">{row.project !== null ? Number(row.project).toFixed(2) : "-"}</td>
                            <td className="py-3 px-4 text-center">{row.examScore !== null ? Number(row.examScore).toFixed(2) : "-"}</td>
                            <td className="py-3 px-4 text-center font-semibold">{row.totalScore.toFixed(2)}</td>
                            <td className="py-3 px-4 text-center">{row.grade}</td>
                            <td className="py-3 px-4 text-center text-gray-500">{row.remark}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </section>
            );
          })}

          {termGroups.length === 0 && (
            <div className="text-center py-20 bg-gray-50 dark:bg-gray-800/50 rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">No results found</h3>
              <p className="text-gray-500 mt-2">Results will appear once batches are published.</p>
            </div>
          )}
        </div>
      </div>
    </RoleShell>
  );
}
