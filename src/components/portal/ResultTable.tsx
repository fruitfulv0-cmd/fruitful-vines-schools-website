interface ResultRow {
  id: string;
  subjectName: string;
  firstTest?: number | null;
  midTermTest?: number | null;
  project?: number | null;
  examScore?: number | null;
  score: number;
  grade: string;
  remark: string;
}

export default function ResultTable({
  rows,
}: {
  rows: ResultRow[];
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-white/15">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 dark:bg-slate-800">
          <tr>
            <th className="px-3 py-2 text-left">Subject</th>
            <th className="px-3 py-2 text-right">1st</th>
            <th className="px-3 py-2 text-right">Mid</th>
            <th className="px-3 py-2 text-right">Project</th>
            <th className="px-3 py-2 text-right">Exam</th>
            <th className="px-3 py-2 text-right">Score</th>
            <th className="px-3 py-2 text-right">Grade</th>
            <th className="px-3 py-2 text-left">Remark</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-t border-gray-100 dark:border-white/10">
              <td className="px-3 py-2">{row.subjectName}</td>
              <td className="px-3 py-2 text-right">{row.firstTest ?? "-"}</td>
              <td className="px-3 py-2 text-right">{row.midTermTest ?? "-"}</td>
              <td className="px-3 py-2 text-right">{row.project ?? "-"}</td>
              <td className="px-3 py-2 text-right">{row.examScore ?? "-"}</td>
              <td className="px-3 py-2 text-right font-semibold">{row.score.toFixed(2)}</td>
              <td className="px-3 py-2 text-right font-semibold">{row.grade}</td>
              <td className="px-3 py-2">{row.remark}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
