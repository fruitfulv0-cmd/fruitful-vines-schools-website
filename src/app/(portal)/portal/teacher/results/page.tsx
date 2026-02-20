import { parse } from "csv-parse/sync";
import { revalidatePath } from "next/cache";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import RoleShell from "@/components/portal/RoleShell";
import { requireRole } from "@/lib/auth/rbac";
import { prisma } from "@/lib/prisma";
import { manualResultUploadSchema } from "@/lib/validation/schemas";
import { logAudit } from "@/lib/portal/audit";
import {
  hasAnyResultComponent,
  parseOptionalNumber,
  PreparedResultInput,
  upsertResultComponents,
  validateComponentScores,
  validateTeacherUploadContext,
} from "@/lib/portal/result-entry";
import { getActiveAcademicContext } from "@/lib/portal/results";

interface Props {
  searchParams: Promise<{
    classId?: string;
    subjectId?: string;
    termId?: string;
    sessionId?: string;
  }>;
}

function buildResultsRedirect(params: {
  classId?: string;
  subjectId?: string;
  termId?: string;
  sessionId?: string;
  ok?: string;
  error?: string;
}) {
  const next = new URLSearchParams();
  if (params.classId) next.set("classId", params.classId);
  if (params.subjectId) next.set("subjectId", params.subjectId);
  if (params.termId) next.set("termId", params.termId);
  if (params.sessionId) next.set("sessionId", params.sessionId);
  if (params.ok) next.set("ok", params.ok);
  if (params.error) next.set("error", params.error);
  const query = next.toString();
  return `/portal/teacher/results${query ? `?${query}` : ""}`;
}

async function manualUploadAction(formData: FormData) {
  "use server";
  const parsed = manualResultUploadSchema.safeParse({
    classId: formData.get("classId"),
    subjectId: formData.get("subjectId"),
    termId: formData.get("termId"),
    sessionId: formData.get("sessionId"),
  });

  if (!parsed.success) {
    redirect(buildResultsRedirect({ error: "Invalid class, subject, session or term selection." }));
  }

  try {
    const session = await requireRole("teacher");
    const context = await validateTeacherUploadContext({
      userId: session.user.id,
      classId: parsed.data.classId,
      subjectId: parsed.data.subjectId,
      termId: parsed.data.termId,
      sessionId: parsed.data.sessionId,
    });
    const isMock = String(formData.get("isMock") ?? "") === "on";

    const prepared: PreparedResultInput[] = [];
    for (const student of context.students) {
      const firstTest = parseOptionalNumber(formData.get(`firstTest_${student.id}`));
      const midTermTest = parseOptionalNumber(formData.get(`midTermTest_${student.id}`));
      const project = parseOptionalNumber(formData.get(`project_${student.id}`));
      const examScore = parseOptionalNumber(formData.get(`examScore_${student.id}`));

      if ([firstTest, midTermTest, project, examScore].some((value) => Number.isNaN(value))) {
        redirect(buildResultsRedirect({ ...parsed.data, error: "All score fields must be numeric values." }));
      }

      const payload = { firstTest, midTermTest, project, examScore };
      if (!hasAnyResultComponent(payload)) continue;
      if (!validateComponentScores(payload)) {
        redirect(
          buildResultsRedirect({
            ...parsed.data,
            error: "Score limits: First/Mid/Project must be 0-10, Exam must be 0-70.",
          })
        );
      }

      prepared.push({
        studentProfileId: student.id,
        admissionNumber: student.admissionNumber,
        ...payload,
        isMock,
      });
    }

    if (prepared.length === 0) {
      redirect(buildResultsRedirect({ ...parsed.data, error: "No result components were provided." }));
    }

    const batch = await upsertResultComponents({
      uploaderUserId: session.user.id,
      classId: parsed.data.classId,
      subjectId: parsed.data.subjectId,
      termId: parsed.data.termId,
      sessionId: parsed.data.sessionId,
      method: "MANUAL",
      originalFilename: "manual-entry-components",
      prepared,
    });

    await logAudit({
      actorUserId: session.user.id,
      action: "UPLOAD_RESULTS_MANUAL_COMPONENTS",
      metadataJson: { batchId: batch.id, affected: prepared.length, isMock },
    });

    revalidatePath("/portal/teacher/results");
    redirect(buildResultsRedirect({ ...parsed.data, ok: `Saved results for ${prepared.length} students.` }));
  } catch (error) {
    if (isRedirectError(error)) throw error;
    console.error("[teacher/results] manual upload failed", error);
    redirect(
      buildResultsRedirect({
        ...parsed.data,
        error: error instanceof Error ? error.message : "Manual upload failed. Please try again.",
      })
    );
  }
}

type CsvRow = {
  admissionNumber?: string;
  firstTest?: string;
  midTermTest?: string;
  project?: string;
  examScore?: string;
};

async function csvUploadAction(formData: FormData) {
  "use server";
  const parsed = manualResultUploadSchema.safeParse({
    classId: formData.get("classId"),
    subjectId: formData.get("subjectId"),
    termId: formData.get("termId"),
    sessionId: formData.get("sessionId"),
  });

  if (!parsed.success) {
    redirect(buildResultsRedirect({ error: "Invalid class, subject, session or term selection." }));
  }

  try {
    const session = await requireRole("teacher");
    const file = formData.get("csv");
    if (!(file instanceof File)) {
      redirect(buildResultsRedirect({ ...parsed.data, error: "CSV file is required." }));
    }

    const context = await validateTeacherUploadContext({
      userId: session.user.id,
      classId: parsed.data.classId,
      subjectId: parsed.data.subjectId,
      termId: parsed.data.termId,
      sessionId: parsed.data.sessionId,
    });
    const byAdmission = new Map(context.students.map((student) => [student.admissionNumber, student]));
    const isMock = String(formData.get("isMock") ?? "") === "on";

    const rows = parse(await file.text(), {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    }) as CsvRow[];

    if (rows.length === 0) {
      redirect(buildResultsRedirect({ ...parsed.data, error: "CSV contains no rows." }));
    }

    const prepared: PreparedResultInput[] = [];
    const seen = new Set<string>();

    for (const row of rows) {
      const admissionNumber = String(row.admissionNumber ?? "").trim();
      if (!admissionNumber) {
        redirect(buildResultsRedirect({ ...parsed.data, error: "Every CSV row must include admissionNumber." }));
      }
      if (seen.has(admissionNumber)) {
        redirect(buildResultsRedirect({ ...parsed.data, error: `Duplicate admission number: ${admissionNumber}.` }));
      }
      seen.add(admissionNumber);

      const student = byAdmission.get(admissionNumber);
      if (!student) {
        redirect(buildResultsRedirect({ ...parsed.data, error: `Student not found in class: ${admissionNumber}.` }));
      }

      const payload = {
        firstTest: parseOptionalNumber(row.firstTest),
        midTermTest: parseOptionalNumber(row.midTermTest),
        project: parseOptionalNumber(row.project),
        examScore: parseOptionalNumber(row.examScore),
      };

      if ([payload.firstTest, payload.midTermTest, payload.project, payload.examScore].some((value) => Number.isNaN(value))) {
        redirect(buildResultsRedirect({ ...parsed.data, error: `Invalid numeric value for ${admissionNumber}.` }));
      }
      if (!hasAnyResultComponent(payload)) continue;
      if (!validateComponentScores(payload)) {
        redirect(
          buildResultsRedirect({
            ...parsed.data,
            error: `Score limits failed for ${admissionNumber} (First/Mid/Project: 0-10, Exam: 0-70).`,
          })
        );
      }

      prepared.push({
        studentProfileId: student.id,
        admissionNumber: student.admissionNumber,
        ...payload,
        isMock,
      });
    }

    if (prepared.length === 0) {
      redirect(buildResultsRedirect({ ...parsed.data, error: "CSV had no score components to upload." }));
    }

    const batch = await upsertResultComponents({
      uploaderUserId: session.user.id,
      classId: parsed.data.classId,
      subjectId: parsed.data.subjectId,
      termId: parsed.data.termId,
      sessionId: parsed.data.sessionId,
      method: "CSV",
      originalFilename: file.name,
      prepared,
    });

    await logAudit({
      actorUserId: session.user.id,
      action: "UPLOAD_RESULTS_CSV_COMPONENTS",
      metadataJson: { batchId: batch.id, filename: file.name, affected: prepared.length, isMock },
    });

    revalidatePath("/portal/teacher/results");
    redirect(buildResultsRedirect({ ...parsed.data, ok: `Uploaded results for ${prepared.length} students.` }));
  } catch (error) {
    if (isRedirectError(error)) throw error;
    console.error("[teacher/results] csv upload failed", error);
    redirect(
      buildResultsRedirect({
        ...parsed.data,
        error: error instanceof Error ? error.message : "CSV upload failed. Please try again.",
      })
    );
  }
}

export default async function TeacherResultsPage({ searchParams }: Props) {
  const session = await requireRole("teacher");
  const filters = await searchParams;

  const teacher = await prisma.teacherProfile.findUnique({ where: { userId: session.user.id } });
  if (!teacher) {
    return (
      <RoleShell role="teacher" title="Upload Results">
        <p className="text-sm text-muted-light dark:text-gray-300">Teacher profile not found. Contact admin.</p>
      </RoleShell>
    );
  }

  const assignments = await prisma.teacherClassAssignment.findMany({
    where: { teacherProfileId: teacher.id },
    include: {
      classRoom: { select: { id: true, name: true } },
      subject: { select: { id: true, name: true } },
    },
    orderBy: [{ classRoom: { name: "asc" } }, { subject: { name: "asc" } }],
  });

  const classOptions = Array.from(
    new Map(assignments.map((assignment) => [assignment.classRoom.id, assignment.classRoom])).values()
  );

  const { session: activeSession, term: activeTerm } = await getActiveAcademicContext();
  const selectedClassId = filters.classId ?? classOptions[0]?.id ?? "";
  const selectedSessionId = filters.sessionId ?? activeSession?.id ?? "";

  const [sessions, terms] = await Promise.all([
    prisma.academicSession.findMany({ orderBy: { startDate: "desc" } }),
    selectedSessionId
      ? prisma.term.findMany({ where: { sessionId: selectedSessionId }, orderBy: { startDate: "asc" } })
      : Promise.resolve([]),
  ]);

  const selectedTermId =
    filters.termId ?? (activeTerm?.sessionId === selectedSessionId ? activeTerm.id : terms[0]?.id ?? "");
  const subjectOptions = assignments
    .filter((assignment) => assignment.classId === selectedClassId && assignment.subject)
    .map((assignment) => assignment.subject!)
    .filter((subject, index, list) => list.findIndex((row) => row.id === subject.id) === index);
  const selectedSubjectId = filters.subjectId ?? subjectOptions[0]?.id ?? "";

  const [students, uploads] = await Promise.all([
    selectedClassId ? prisma.studentProfile.findMany({ where: { classId: selectedClassId }, orderBy: { fullName: "asc" } }) : Promise.resolve([]),
    prisma.resultBatchUpload.findMany({
      where: { uploaderUserId: session.user.id },
      include: {
        classRoom: { select: { name: true } },
        subject: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
  ]);

  return (
    <RoleShell role="teacher" title="Upload Results (CA + Exam)">
      <form method="GET" className="grid gap-3 rounded-xl border border-gray-200 p-4 dark:border-white/15 sm:grid-cols-4">
        <select name="classId" defaultValue={selectedClassId} className="rounded border border-gray-300 px-3 py-2 text-sm" required>
          <option value="">Select class</option>
          {classOptions.map((classroom) => (
            <option key={classroom.id} value={classroom.id}>
              {classroom.name}
            </option>
          ))}
        </select>
        <select name="subjectId" defaultValue={selectedSubjectId} className="rounded border border-gray-300 px-3 py-2 text-sm" required>
          <option value="">Select assigned subject</option>
          {subjectOptions.map((subject) => (
            <option key={subject.id} value={subject.id}>
              {subject.name}
            </option>
          ))}
        </select>
        <select name="sessionId" defaultValue={selectedSessionId} className="rounded border border-gray-300 px-3 py-2 text-sm" required>
          <option value="">Select session</option>
          {sessions.map((sessionRow) => (
            <option key={sessionRow.id} value={sessionRow.id}>
              {sessionRow.name}
            </option>
          ))}
        </select>
        <select name="termId" defaultValue={selectedTermId} className="rounded border border-gray-300 px-3 py-2 text-sm" required>
          <option value="">Select term</option>
          {terms.map((term) => (
            <option key={term.id} value={term.id}>
              {term.name}
            </option>
          ))}
        </select>
        <button className="brand-btn-primary w-fit sm:col-span-4">Load Class Sheet</button>
      </form>

      {selectedClassId && selectedSubjectId && selectedTermId && selectedSessionId && (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <form action={manualUploadAction} className="rounded-xl border border-gray-200 p-4 dark:border-white/15">
            <h2 className="font-semibold text-navy dark:text-white">Manual Entry</h2>
            <p className="mt-1 text-xs text-muted-light dark:text-gray-300">
              Enter any component now and submit again later for missing components.
            </p>
            <input type="hidden" name="classId" value={selectedClassId} />
            <input type="hidden" name="subjectId" value={selectedSubjectId} />
            <input type="hidden" name="termId" value={selectedTermId} />
            <input type="hidden" name="sessionId" value={selectedSessionId} />
            <label className="mt-3 flex items-center gap-2 text-xs font-medium text-gray-700 dark:text-gray-200">
              <input type="checkbox" name="isMock" className="size-4" />
              Mark as mock exam entry
            </label>

            <div className="mt-3 max-h-[440px] overflow-auto rounded border border-gray-200 dark:border-white/10">
              <table className="w-full text-xs">
                <thead className="bg-gray-50 dark:bg-slate-800">
                  <tr>
                    <th className="px-2 py-2 text-left">Admission</th>
                    <th className="px-2 py-2 text-left">Student</th>
                    <th className="px-2 py-2 text-left">1st (10)</th>
                    <th className="px-2 py-2 text-left">Mid (10)</th>
                    <th className="px-2 py-2 text-left">Project (10)</th>
                    <th className="px-2 py-2 text-left">Exam (70)</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => (
                    <tr key={student.id} className="border-t border-gray-100 dark:border-white/10">
                      <td className="px-2 py-2 font-mono">{student.admissionNumber}</td>
                      <td className="px-2 py-2">{student.fullName}</td>
                      <td className="px-2 py-2">
                        <input type="number" min={0} max={10} step="0.01" name={`firstTest_${student.id}`} className="w-20 rounded border border-gray-300 px-2 py-1" />
                      </td>
                      <td className="px-2 py-2">
                        <input type="number" min={0} max={10} step="0.01" name={`midTermTest_${student.id}`} className="w-20 rounded border border-gray-300 px-2 py-1" />
                      </td>
                      <td className="px-2 py-2">
                        <input type="number" min={0} max={10} step="0.01" name={`project_${student.id}`} className="w-20 rounded border border-gray-300 px-2 py-1" />
                      </td>
                      <td className="px-2 py-2">
                        <input type="number" min={0} max={70} step="0.01" name={`examScore_${student.id}`} className="w-20 rounded border border-gray-300 px-2 py-1" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <button className="brand-btn-primary mt-4">Submit Manual Results</button>
          </form>

          <form action={csvUploadAction} className="rounded-xl border border-gray-200 p-4 dark:border-white/15" encType="multipart/form-data">
            <h2 className="font-semibold text-navy dark:text-white">CSV Upload</h2>
            <input type="hidden" name="classId" value={selectedClassId} />
            <input type="hidden" name="subjectId" value={selectedSubjectId} />
            <input type="hidden" name="termId" value={selectedTermId} />
            <input type="hidden" name="sessionId" value={selectedSessionId} />
            <label className="mt-3 flex items-center gap-2 text-xs font-medium text-gray-700 dark:text-gray-200">
              <input type="checkbox" name="isMock" className="size-4" />
              Mark CSV upload as mock exam
            </label>

            <p className="mt-2 text-sm text-muted-light dark:text-gray-300">
              Use columns: <code>admissionNumber,firstTest,midTermTest,project,examScore</code>.
            </p>
            <Link
              href={`/api/results/template?classId=${selectedClassId}&subjectId=${selectedSubjectId}`}
              className="mt-3 inline-block rounded bg-navy px-3 py-2 text-sm font-semibold text-white"
            >
              Download CSV Template
            </Link>

            <input
              name="csv"
              type="file"
              accept=".csv,text/csv"
              className="mt-4 block w-full rounded border border-gray-300 px-3 py-2 text-sm"
              required
            />
            <button className="brand-btn-primary mt-4">Upload CSV</button>
          </form>
        </div>
      )}

      {selectedClassId && subjectOptions.length === 0 && (
        <p className="mt-4 rounded border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:border-amber-500/40 dark:bg-amber-950/20 dark:text-amber-300">
          No subject-level assignment found for this class. Ask admin/HoD to assign you to specific subjects first.
        </p>
      )}

      <div className="mt-8 rounded-xl border border-gray-200 p-4 dark:border-white/15">
        <h2 className="font-display text-lg font-semibold text-navy dark:text-white">Recent Upload Batches</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {uploads.map((upload) => (
            <li key={upload.id} className="rounded border border-gray-200 px-3 py-2 dark:border-white/10">
              {upload.classRoom.name} · {upload.subject.name} · {upload.method} · {upload.status} ·{" "}
              {new Date(upload.createdAt).toLocaleString()}
            </li>
          ))}
          {uploads.length === 0 && <p className="text-sm text-muted-light dark:text-gray-300">No uploads yet.</p>}
        </ul>
      </div>
    </RoleShell>
  );
}
