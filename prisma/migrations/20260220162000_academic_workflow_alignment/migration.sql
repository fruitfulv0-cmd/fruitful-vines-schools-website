-- Academic session/term activation flags
ALTER TABLE "public"."academic_sessions"
  ADD COLUMN "is_active" BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE "public"."terms"
  ADD COLUMN "is_active" BOOLEAN NOT NULL DEFAULT false;

WITH latest_session AS (
  SELECT "id"
  FROM "public"."academic_sessions"
  ORDER BY "start_date" DESC
  LIMIT 1
)
UPDATE "public"."academic_sessions" s
SET "is_active" = s."id" = (SELECT "id" FROM latest_session);

WITH candidate_term AS (
  SELECT t."id"
  FROM "public"."terms" t
  ORDER BY
    CASE WHEN CURRENT_DATE BETWEEN t."start_date" AND t."end_date" THEN 0 ELSE 1 END,
    t."start_date" DESC
  LIMIT 1
)
UPDATE "public"."terms" t
SET "is_active" = t."id" = (SELECT "id" FROM candidate_term);

-- Subject-bound teacher assignment
ALTER TABLE "public"."teacher_class_assignments"
  ADD COLUMN "subject_id" UUID;

DROP INDEX IF EXISTS "teacher_class_assignments_teacher_profile_id_class_id_key";

CREATE UNIQUE INDEX "teacher_class_assignments_teacher_profile_id_class_id_subj_key"
  ON "public"."teacher_class_assignments"("teacher_profile_id", "class_id", "subject_id");

CREATE INDEX "teacher_class_assignments_teacher_profile_id_class_id_idx"
  ON "public"."teacher_class_assignments"("teacher_profile_id", "class_id");

ALTER TABLE "public"."teacher_class_assignments"
  ADD CONSTRAINT "teacher_class_assignments_subject_id_fkey"
  FOREIGN KEY ("subject_id") REFERENCES "public"."subjects"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

WITH single_subject_classes AS (
  SELECT "class_id", MIN("id"::text)::uuid AS "subject_id"
  FROM "public"."subjects"
  GROUP BY "class_id"
  HAVING COUNT(*) = 1
)
UPDATE "public"."teacher_class_assignments" tca
SET "subject_id" = ssc."subject_id"
FROM single_subject_classes ssc
WHERE tca."class_id" = ssc."class_id"
  AND tca."subject_id" IS NULL;

-- Result component breakdown + auditability fields
ALTER TABLE "public"."results"
  ADD COLUMN "first_test" DECIMAL(5, 2),
  ADD COLUMN "mid_term_test" DECIMAL(5, 2),
  ADD COLUMN "project" DECIMAL(5, 2),
  ADD COLUMN "exam_score" DECIMAL(5, 2),
  ADD COLUMN "is_mock" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

UPDATE "public"."results"
SET "exam_score" = "score"
WHERE "exam_score" IS NULL;

-- Attendance subject context + conflict-safe uniqueness
ALTER TABLE "public"."attendance_records"
  ADD COLUMN "subject_id" UUID;

DROP INDEX IF EXISTS "attendance_records_student_profile_id_date_class_id_key";

CREATE UNIQUE INDEX "attendance_records_student_profile_id_date_class_id_s_key"
  ON "public"."attendance_records"("student_profile_id", "date", "class_id", "subject_id");

CREATE INDEX "attendance_records_class_id_date_subject_id_idx"
  ON "public"."attendance_records"("class_id", "date", "subject_id");

ALTER TABLE "public"."attendance_records"
  ADD CONSTRAINT "attendance_records_subject_id_fkey"
  FOREIGN KEY ("subject_id") REFERENCES "public"."subjects"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;
