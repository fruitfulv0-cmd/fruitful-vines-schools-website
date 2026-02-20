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

async function validateTeacherUploadContext(params: {
  userId: string;
  classId: string;
  subjectId: string;
  termId: string;
  sessionId: string;
}) {
  const teacher = await prisma.teacherProfile.findUnique({
    where: { userId: params.userId },
    select: { id: true },
  });
  if (!teacher) throw new Error("Teacher profile not found.");

  const [assignment, subject, term] = await Promise.all([
    prisma.teacherClassAssignment.findFirst({
      where: { teacherProfileId: teacher.id, classId: params.classId },
      select: { id: true },
    }),
    prisma.subject.findUnique({
      where: { id: params.subjectId },
      select: { id: true, classId: true },
    }),
    prisma.term.findUnique({
      where: { id: params.termId },
      select: { id: true, sessionId: true },
    }),
  ]);

  if (!assignment) throw new Error("Teacher is not assigned to this class.");
  if (!subject || subject.classId !== params.classId) {
    throw new Error("Selected subject does not belong to the selected class.");
  }
  if (!term || term.sessionId !== params.sessionId) {
    throw new Error("Selected term does not belong to the selected academic session.");
  }

  const students = await prisma.studentProfile.findMany({
    where: { classId: params.classId },
    select: { id: true, admissionNumber: true },
  });

  return { teacher, students };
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

    const studentIdSet = new Set(context.students.map((student) => student.id));
    const prepared: Array<{ studentProfileId: string; score: number }> = [];

    for (const [key, value] of formData.entries()) {
      if (!key.startsWith("score_")) continue;

      const studentId = key.replace("score_", "");
      const raw = String(value ?? "").trim();
      if (!raw) continue;

      if (!studentIdSet.has(studentId)) {
        redirect(
          buildResultsRedirect({
            ...parsed.data,
            error: "Submitted sheet includes a student outside the selected class.",
          })
        );
      }

      const score = Number(raw);
      if (!Number.isFinite(score) || score < 0 || score > 100) {
        redirect(
          buildResultsRedirect({
            ...parsed.data,
            error: "Scores must be numeric values between 0 and 100.",
          })
        );
      }

      prepared.push({ studentProfileId: studentId, score });
    }

    if (prepared.length === 0) {
      redirect(buildResultsRedirect({ ...parsed.data, error: "No scores were provided." }));
    }

    const duplicates = await prisma.result.findMany({
      where: {
        studentProfileId: { in: prepared.map((row) => row.studentProfileId) },
        subjectId: parsed.data.subjectId,
        classId: parsed.data.classId,
        termId: parsed.data.termId,
        sessionId: parsed.data.sessionId,
      },
      select: { id: true, studentProfileId: true },
    });

    if (duplicates.length > 0) {
      redirect(
        buildResultsRedirect({
          ...parsed.data,
          error: "Duplicate results already exist for one or more students.",
        })
      );
    }

    const batch = await prisma.resultBatchUpload.create({
      data: {
        uploaderUserId: session.user.id,
        classId: parsed.data.classId,
        subjectId: parsed.data.subjectId,
        termId: parsed.data.termId,
        sessionId: parsed.data.sessionId,
        method: "MANUAL",
        originalFilename: "manual-entry",
        status: "DRAFT",
      },
    });

    await prisma.result.createMany({
      data: prepared.map((row) => ({
        studentProfileId: row.studentProfileId,
        subjectId: parsed.data.subjectId,
        classId: parsed.data.classId,
        termId: parsed.data.termId,
        sessionId: parsed.data.sessionId,
        batchUploadId: batch.id,
        score: row.score,
      })),
    });

    await logAudit({
      actorUserId: session.user.id,
      action: "UPLOAD_RESULTS_MANUAL",
      metadataJson: { batchId: batch.id, created: prepared.length },
    });

    revalidatePath("/portal/teacher/results");
    redirect(buildResultsRedirect({ ...parsed.data, ok: `Saved ${prepared.length} manual results.` }));
  } catch (error) {
    if (isRedirectError(error)) throw error;
    console.error("[teacher/results] manual upload failed", error);
    redirect(buildResultsRedirect({ ...parsed.data, error: "Manual upload failed. Please try again." }));
  }
}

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
    const text = await file.text();
    const rows = parse(text, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    }) as Array<{ admissionNumber?: string; score?: string }>;

    if (rows.length === 0) {
      redirect(buildResultsRedirect({ ...parsed.data, error: "CSV contains no rows." }));
    }

    const seen = new Set<string>();
    const prepared: Array<{ studentProfileId: string; score: number; admissionNumber: string }> = [];

    for (const row of rows) {
      const admissionNumber = String(row.admissionNumber ?? "").trim();
      const score = Number(String(row.score ?? ""));

      if (!admissionNumber || !Number.isFinite(score) || score < 0 || score > 100) {
        redirect(
          buildResultsRedirect({
            ...parsed.data,
            error: "Invalid CSV format. Use admissionNumber and score (0-100).",
          })
        );
      }
      if (seen.has(admissionNumber)) {
        redirect(buildResultsRedirect({ ...parsed.data, error: `Duplicate admission number: ${admissionNumber}.` }));
      }
      seen.add(admissionNumber);

      const student = byAdmission.get(admissionNumber);
      if (!student) {
        redirect(buildResultsRedirect({ ...parsed.data, error: `Student not found: ${admissionNumber}.` }));
      }

      prepared.push({ studentProfileId: student.id, score, admissionNumber });
    }

    const duplicates = await prisma.result.findMany({
      where: {
        studentProfileId: { in: prepared.map((row) => row.studentProfileId) },
        subjectId: parsed.data.subjectId,
        classId: parsed.data.classId,
        termId: parsed.data.termId,
        sessionId: parsed.data.sessionId,
      },
      select: { studentProfileId: true },
    });
    if (duplicates.length > 0) {
      redirect(
        buildResultsRedirect({
          ...parsed.data,
          error: "Duplicate result entries already exist for one or more students.",
        })
      );
    }

    const batch = await prisma.resultBatchUpload.create({
      data: {
        uploaderUserId: session.user.id,
        classId: parsed.data.classId,
        subjectId: parsed.data.subjectId,
        termId: parsed.data.termId,
        sessionId: parsed.data.sessionId,
        method: "CSV",
        originalFilename: file.name,
        status: "DRAFT",
      },
    });

    await prisma.result.createMany({
      data: prepared.map((row) => ({
        studentProfileId: row.studentProfileId,
        subjectId: parsed.data.subjectId,
        classId: parsed.data.classId,
        termId: parsed.data.termId,
        sessionId: parsed.data.sessionId,
        batchUploadId: batch.id,
        score: row.score,
      })),
    });

    await logAudit({
      actorUserId: session.user.id,
      action: "UPLOAD_RESULTS_CSV",
      metadataJson: { batchId: batch.id, filename: file.name, created: prepared.length },
    });

    revalidatePath("/portal/teacher/results");
    redirect(buildResultsRedirect({ ...parsed.data, ok: `Uploaded ${prepared.length} CSV results.` }));
  } catch (error) {
    if (isRedirectError(error)) throw error;
    console.error("[teacher/results] csv upload failed", error);
    redirect(buildResultsRedirect({ ...parsed.data, error: "CSV upload failed. Please try again." }));
  }
}

export default async function TeacherResultsPage({ searchParams }: Props) {
  const session = await requireRole("teacher");
  const { classId, subjectId, termId, sessionId } = await searchParams;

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
    include: { classRoom: true },
  });

  const [subjects, terms, sessions, students, uploads] = await Promise.all([
    classId ? prisma.subject.findMany({ where: { classId } }) : Promise.resolve([]),
    prisma.term.findMany({ orderBy: { startDate: "desc" } }),
    prisma.academicSession.findMany({ orderBy: { startDate: "desc" } }),
    classId ? prisma.studentProfile.findMany({ where: { classId }, orderBy: { fullName: "asc" } }) : Promise.resolve([]),
    prisma.resultBatchUpload.findMany({
      where: { uploaderUserId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
  ]);

  return (
    <RoleShell role="teacher" title="Upload Results (Manual + CSV)">
      <form method="GET" className="grid gap-3 rounded-xl border border-gray-200 p-4 dark:border-white/15 sm:grid-cols-4">
        <select name="classId" defaultValue={classId} className="rounded border border-gray-300 px-3 py-2 text-sm" required>
          <option value="">Select class</option>
          {assignments.map((assignment) => (
            <option key={assignment.classId} value={assignment.classId}>
              {assignment.classRoom.name}
            </option>
          ))}
        </select>
        <select name="subjectId" defaultValue={subjectId} className="rounded border border-gray-300 px-3 py-2 text-sm" required>
          <option value="">Select subject</option>
          {subjects.map((subject) => (
            <option key={subject.id} value={subject.id}>
              {subject.name}
            </option>
          ))}
        </select>
        <select name="sessionId" defaultValue={sessionId} className="rounded border border-gray-300 px-3 py-2 text-sm" required>
          <option value="">Select session</option>
          {sessions.map((sessionRow) => (
            <option key={sessionRow.id} value={sessionRow.id}>
              {sessionRow.name}
            </option>
          ))}
        </select>
        <select name="termId" defaultValue={termId} className="rounded border border-gray-300 px-3 py-2 text-sm" required>
          <option value="">Select term</option>
          {terms.map((term) => (
            <option key={term.id} value={term.id}>
              {term.name}
            </option>
          ))}
        </select>
        <button className="brand-btn-primary w-fit sm:col-span-4">Load Class Sheet</button>
      </form>

      {classId && subjectId && termId && sessionId && (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <form action={manualUploadAction} className="rounded-xl border border-gray-200 p-4 dark:border-white/15">
            <h2 className="font-semibold text-navy dark:text-white">Manual Entry</h2>
            <input type="hidden" name="classId" value={classId} />
            <input type="hidden" name="subjectId" value={subjectId} />
            <input type="hidden" name="termId" value={termId} />
            <input type="hidden" name="sessionId" value={sessionId} />

            <div className="mt-3 max-h-[420px] overflow-auto rounded border border-gray-200 dark:border-white/10">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-slate-800">
                  <tr>
                    <th className="px-3 py-2 text-left">Admission No</th>
                    <th className="px-3 py-2 text-left">Student</th>
                    <th className="px-3 py-2 text-left">Score</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => (
                    <tr key={student.id} className="border-t border-gray-100 dark:border-white/10">
                      <td className="px-3 py-2 font-mono text-xs">{student.admissionNumber}</td>
                      <td className="px-3 py-2">{student.fullName}</td>
                      <td className="px-3 py-2">
                        <input
                          type="number"
                          min={0}
                          max={100}
                          step="0.01"
                          name={`score_${student.id}`}
                          className="w-24 rounded border border-gray-300 px-2 py-1"
                        />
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
            <input type="hidden" name="classId" value={classId} />
            <input type="hidden" name="subjectId" value={subjectId} />
            <input type="hidden" name="termId" value={termId} />
            <input type="hidden" name="sessionId" value={sessionId} />

            <p className="mt-2 text-sm text-muted-light dark:text-gray-300">
              Download template, fill with <code>admissionNumber,score</code>, then upload.
            </p>
            <Link
              href={`/api/results/template?classId=${classId}`}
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

      <div className="mt-8 rounded-xl border border-gray-200 p-4 dark:border-white/15">
        <h2 className="font-display text-lg font-semibold text-navy dark:text-white">Recent Upload Batches</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {uploads.map((upload) => (
            <li key={upload.id} className="rounded border border-gray-200 px-3 py-2 dark:border-white/10">
              {upload.method} · {upload.originalFilename} · {upload.status} · {new Date(upload.createdAt).toLocaleString()}
            </li>
          ))}
        </ul>
      </div>
    </RoleShell>
  );
}
