import RoleShell from "@/components/portal/RoleShell";
import DocumentUploader from "@/components/portal/DocumentUploader";
import { requireRole } from "@/lib/auth/rbac";
import { prisma } from "@/lib/prisma";

export default async function StudentDocumentsPage() {
  const session = await requireRole("student");
  const student = await prisma.studentProfile.findUnique({
    where: { userId: session.user.id },
    select: { id: true, fullName: true },
  });

  if (!student) {
    return (
      <RoleShell role="student" title="My Documents">
        <p className="text-sm text-muted-light dark:text-gray-300">Student profile not found.</p>
      </RoleShell>
    );
  }

  const documents = await prisma.fileRecord.findMany({
    where: {
      entityId: student.id,
      entityType: { in: ["student_profile_document", "birth_certificate"] },
    },
    orderBy: { createdAt: "desc" },
    take: 80,
  });

  return (
    <RoleShell role="student" title="My Documents">
      <div className="grid gap-6 xl:grid-cols-2">
        <DocumentUploader
          entityType="student_profile_document"
          entityId={student.id}
          title="Profile Documents"
          description="Upload profile documents (ID card, supporting records)."
          accept=".pdf,image/png,image/jpeg"
        />
        <DocumentUploader
          entityType="birth_certificate"
          entityId={student.id}
          title="Birth Certificate"
          description="Upload birth certificate copy (PDF/JPG/PNG)."
          accept=".pdf,image/png,image/jpeg"
        />
      </div>

      <div className="mt-6 rounded-xl border border-gray-200 p-4 dark:border-white/15">
        <h2 className="font-semibold text-navy dark:text-white">Uploaded Documents</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {documents.map((doc) => (
            <li key={doc.id} className="rounded border border-gray-200 px-3 py-2 dark:border-white/10">
              <p className="font-medium text-navy dark:text-white">{doc.filename}</p>
              <p className="text-xs text-gray-500">
                {doc.entityType} · {new Date(doc.createdAt).toLocaleString()}
              </p>
              <a
                href={`/api/uploads/files/${doc.id}/view`}
                target="_blank"
                rel="noreferrer"
                className="mt-1 inline-block text-xs font-semibold text-primary hover:underline"
              >
                View Document
              </a>
            </li>
          ))}
          {documents.length === 0 && (
            <p className="text-sm text-muted-light dark:text-gray-300">No documents uploaded yet.</p>
          )}
        </ul>
      </div>
    </RoleShell>
  );
}
