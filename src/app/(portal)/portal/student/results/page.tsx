import { auth } from "@/lib/auth/config";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { FileText, Calendar } from "lucide-react";

export default async function StudentResultsPage() {
  const session = await auth();

  if (!session?.user || session.user.role !== "student") {
    redirect("/portal/login");
  }

  // Fetch all results for the student
  const results = await prisma.result.findMany({
    where: {
      studentProfile: {
        userId: session.user.id,
      },
      OR: [{ batchUploadId: null }, { batchUpload: { status: "PUBLISHED" } }],
    },
    include: {
      subject: true,
      term: true,
      session: true,
    },
    orderBy: [
      { session: { startDate: "desc" } },
      { term: { startDate: "desc" } },
      { subject: { name: "asc" } },
    ],
  });

  // Group results by Session -> Term
  type GroupedResults = {
    sessionName: string;
    terms: {
      termName: string;
      results: typeof results;
    }[];
  };

  const grouped: GroupedResults[] = [];

  results.forEach((result) => {
    let sessionGroup = grouped.find((g) => g.sessionName === result.session.name);
    if (!sessionGroup) {
      sessionGroup = { sessionName: result.session.name, terms: [] };
      grouped.push(sessionGroup);
    }

    let termGroup = sessionGroup.terms.find((t) => t.termName === result.term.name);
    if (!termGroup) {
      termGroup = { termName: result.term.name, results: [] };
      sessionGroup.terms.push(termGroup);
    }

    termGroup.results.push(result);
  });

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-2xl font-display font-bold text-text-light dark:text-text-dark mb-2">
        My Results
      </h1>
      <p className="text-muted-light dark:text-muted-dark mb-8">
        Academic performance history
      </p>

      <div className="space-y-8">
        {grouped.map((sessionGroup) => (
          <div key={sessionGroup.sessionName} className="space-y-6">
            <h2 className="text-xl font-bold text-gray-400 border-b border-gray-200 dark:border-gray-700 pb-2 flex items-center gap-2">
              <Calendar size={20} />
              {sessionGroup.sessionName} Session
            </h2>

            {sessionGroup.terms.map((termGroup) => {
              // Calculate average
              const totalScore = termGroup.results.reduce((acc, r) => acc + Number(r.score), 0);
              const average = termGroup.results.length > 0 ? (totalScore / termGroup.results.length).toFixed(1) : 0;

              return (
                <div
                  key={termGroup.termName}
                  className="bg-white dark:bg-surface-dark rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden"
                >
                  <div className="bg-gray-50 dark:bg-gray-800/50 px-6 py-4 flex justify-between items-center border-b border-gray-100 dark:border-gray-700">
                    <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                      <FileText size={18} className="text-primary" />
                      {termGroup.termName}
                    </h3>
                    <div className="text-sm">
                      <span className="text-gray-500 mr-2">Average:</span>
                      <span className="font-bold text-gray-900 dark:text-white bg-white dark:bg-gray-700 px-2 py-1 rounded-md shadow-sm">
                        {average}%
                      </span>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-white dark:bg-surface-dark border-b border-gray-100 dark:border-gray-700">
                          <th className="text-left py-3 px-6 font-semibold text-gray-500 w-1/2">
                            Subject
                          </th>
                          <th className="text-center py-3 px-6 font-semibold text-gray-500">
                            Score
                          </th>
                          <th className="text-center py-3 px-6 font-semibold text-gray-500">
                            Grade
                          </th>
                          <th className="text-center py-3 px-6 font-semibold text-gray-500">
                            Remark
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                        {termGroup.results.map((result) => {
                          const score = Number(result.score);
                          let grade = "F";
                          let remark = "Fail";
                          // Grading system (Standard WAEC/NECO style often used)
                          if (score >= 70) { grade = "A"; remark = "Excellent"; }
                          else if (score >= 60) { grade = "B"; remark = "Very Good"; }
                          else if (score >= 50) { grade = "C"; remark = "Credit"; }
                          else if (score >= 45) { grade = "D"; remark = "Pass"; }
                          else if (score >= 40) { grade = "E"; remark = "Fair"; }

                          return (
                            <tr
                              key={result.id}
                              className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                            >
                              <td className="py-3 px-6 font-medium text-gray-900 dark:text-white">
                                {result.subject.name}
                              </td>
                              <td className="py-3 px-6 text-center text-gray-900 dark:text-white font-mono">
                                {score}
                              </td>
                              <td className="py-3 px-6 text-center">
                                <span
                                  className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${grade === "A"
                                      ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                                      : grade === "F"
                                        ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                                        : "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300"
                                    }`}
                                >
                                  {grade}
                                </span>
                              </td>
                              <td className="py-3 px-6 text-center text-gray-500">
                                {remark}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })}
          </div>
        ))}

        {grouped.length === 0 && (
          <div className="text-center py-20 bg-gray-50 dark:bg-gray-800/50 rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">
              No results found
            </h3>
            <p className="text-gray-500 mt-2">
              Results will appear here once they are uploaded by your teachers.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
