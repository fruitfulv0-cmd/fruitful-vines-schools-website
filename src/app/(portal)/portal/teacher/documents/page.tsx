import RoleShell from "@/components/portal/RoleShell";
import DocumentUploader from "@/components/portal/DocumentUploader";
import { requireRole } from "@/lib/auth/rbac";
import { prisma } from "@/lib/prisma";

export default async function TeacherDocumentsPage() {
  const session = await requireRole("teacher");
  const teacher = await prisma.teacherProfile.findUnique({
    where: { userId: session.user.id },
    select: { id: true, fullName: true },
  });

  if (!teacher) {
    return (
      <RoleShell role="teacher" title="Documents">
        <p className="text-sm text-muted-light dark:text-gray-300">Teacher profile not found.</p>
      </RoleShell>
    );
  }

  const lessonPlans = await prisma.fileRecord.findMany({
    where: {
      entityId: teacher.id,
      entityType: "teacher_lesson_plan",
    },
    orderBy: { createdAt: "desc" },
    take: 80,
  });

  return (
    <RoleShell role="teacher" title="Lesson Plan Uploads">
      <DocumentUploader
        entityType="teacher_lesson_plan"
        entityId={teacher.id}
        title="Upload Lesson Plan"
        description="Upload lesson plans in PDF, DOCX, or image format."
        accept=".pdf,.doc,.docx,image/png,image/jpeg"
        maxBytes={10 * 1024 * 1024}
      />

      <div className="mt-6 rounded-xl border border-gray-200 p-4 dark:border-white/15">
        <h2 className="font-semibold text-navy dark:text-white">Recent Lesson Plans</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {lessonPlans.map((doc) => (
            <li key={doc.id} className="rounded border border-gray-200 px-3 py-2 dark:border-white/10">
              <p className="font-medium text-navy dark:text-white">{doc.filename}</p>
              <p className="text-xs text-gray-500">{new Date(doc.createdAt).toLocaleString()}</p>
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
          {lessonPlans.length === 0 && (
            <p className="text-sm text-muted-light dark:text-gray-300">No lesson plan uploads yet.</p>
          )}
        </ul>
      </div>
    </RoleShell>
  );
}
