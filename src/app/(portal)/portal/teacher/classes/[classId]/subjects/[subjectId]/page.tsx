import { redirect } from "next/navigation";

export default async function SubjectResultsRedirectPage({
  params,
}: {
  params: Promise<{ classId: string; subjectId: string }>;
}) {
  const { classId, subjectId } = await params;
  redirect(`/portal/teacher/results?classId=${classId}&subjectId=${subjectId}`);
}
