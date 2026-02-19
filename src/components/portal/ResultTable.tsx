interface ResultRow {
  id: string;
  subjectName: string;
  score: number;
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
            <th className="px-3 py-2 text-right">Score</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-t border-gray-100 dark:border-white/10">
              <td className="px-3 py-2">{row.subjectName}</td>
              <td className="px-3 py-2 text-right font-semibold">{row.score.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
