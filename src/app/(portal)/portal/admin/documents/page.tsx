import RoleShell from "@/components/portal/RoleShell";
import { requireAuth } from "@/lib/auth/rbac";
import { prisma } from "@/lib/prisma";

interface Props {
  searchParams: Promise<{
    entityType?: string;
    q?: string;
  }>;
}

export default async function AdminDocumentsPage({ searchParams }: Props) {
  const session = await requireAuth(["admin", "super_admin"]);
  const filters = await searchParams;

  const selectedEntityType = filters.entityType ?? "";
  const query = (filters.q ?? "").trim();

  const records = await prisma.fileRecord.findMany({
    where: {
      ...(selectedEntityType ? { entityType: selectedEntityType } : {}),
      ...(query
        ? {
            OR: [
              { filename: { contains: query, mode: "insensitive" } },
              { entityType: { contains: query, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 120,
  });

  const entityTypes = [
    "student_profile_document",
    "birth_certificate",
    "teacher_lesson_plan",
    "fee_evidence",
  ];

  return (
    <RoleShell role={session.user.role} title="Document Repository">
      <form method="GET" className="grid gap-2 rounded-xl border border-gray-200 p-4 text-sm dark:border-white/15 sm:grid-cols-3">
        <input
          name="q"
          defaultValue={query}
          placeholder="Search filename/type"
          className="rounded border border-gray-300 px-3 py-2"
        />
        <select name="entityType" defaultValue={selectedEntityType} className="rounded border border-gray-300 px-3 py-2">
          <option value="">All types</option>
          {entityTypes.map((entityType) => (
            <option key={entityType} value={entityType}>
              {entityType}
            </option>
          ))}
        </select>
        <button className="rounded bg-navy px-3 py-2 font-semibold text-white">Apply Filter</button>
      </form>

      <div className="mt-4 space-y-2">
        {records.map((record) => (
          <article key={record.id} className="rounded border border-gray-200 px-3 py-3 text-sm dark:border-white/10">
            <p className="font-semibold text-navy dark:text-white">{record.filename}</p>
            <p className="mt-1 text-xs text-gray-500">
              {record.entityType ?? "untyped"} · {new Date(record.createdAt).toLocaleString()}
            </p>
            <a
              href={`/api/uploads/files/${record.id}/view`}
              target="_blank"
              rel="noreferrer"
              className="mt-1 inline-block text-xs font-semibold text-primary hover:underline"
            >
              View Document
            </a>
          </article>
        ))}
        {records.length === 0 && (
          <p className="text-sm text-muted-light dark:text-gray-300">No document records found.</p>
        )}
      </div>
    </RoleShell>
  );
}
