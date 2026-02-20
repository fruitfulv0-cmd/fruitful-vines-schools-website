DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'FeeCategory') THEN
    CREATE TYPE "FeeCategory" AS ENUM ('TUITION', 'PTA', 'EXAM', 'OTHER');
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'FeeEvidenceStatus') THEN
    CREATE TYPE "FeeEvidenceStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'FINAL_CLEAR');
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'SubjectRegistrationStatus') THEN
    CREATE TYPE "SubjectRegistrationStatus" AS ENUM ('REGISTERED', 'DROPPED');
  END IF;
END $$;

ALTER TABLE "terms"
  ADD COLUMN IF NOT EXISTS "registration_open_at" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "registration_close_at" TIMESTAMP(3);

CREATE TABLE IF NOT EXISTS "fee_evidences" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "reference" TEXT NOT NULL,
  "student_profile_id" UUID NOT NULL,
  "uploader_user_id" UUID NOT NULL,
  "reviewer_user_id" UUID,
  "term_id" UUID NOT NULL,
  "session_id" UUID NOT NULL,
  "category" "FeeCategory" NOT NULL,
  "r2_key" TEXT NOT NULL,
  "file_name" TEXT NOT NULL,
  "mime_type" TEXT NOT NULL,
  "size_bytes" INTEGER NOT NULL,
  "payment_date" DATE,
  "payment_channel" TEXT,
  "comment" TEXT,
  "status" "FeeEvidenceStatus" NOT NULL DEFAULT 'PENDING',
  "admin_comments" TEXT,
  "reviewed_at" TIMESTAMP(3),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "fee_evidences_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "fee_evidences_reference_key" ON "fee_evidences"("reference");
CREATE INDEX IF NOT EXISTS "fee_evidences_student_profile_id_session_id_term_id_status_idx"
  ON "fee_evidences"("student_profile_id", "session_id", "term_id", "status");
CREATE INDEX IF NOT EXISTS "fee_evidences_status_created_at_idx" ON "fee_evidences"("status", "created_at");

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fee_evidences_student_profile_id_fkey') THEN
    ALTER TABLE "fee_evidences"
      ADD CONSTRAINT "fee_evidences_student_profile_id_fkey"
      FOREIGN KEY ("student_profile_id") REFERENCES "student_profiles"("id")
      ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fee_evidences_uploader_user_id_fkey') THEN
    ALTER TABLE "fee_evidences"
      ADD CONSTRAINT "fee_evidences_uploader_user_id_fkey"
      FOREIGN KEY ("uploader_user_id") REFERENCES "users"("id")
      ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fee_evidences_reviewer_user_id_fkey') THEN
    ALTER TABLE "fee_evidences"
      ADD CONSTRAINT "fee_evidences_reviewer_user_id_fkey"
      FOREIGN KEY ("reviewer_user_id") REFERENCES "users"("id")
      ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fee_evidences_term_id_fkey') THEN
    ALTER TABLE "fee_evidences"
      ADD CONSTRAINT "fee_evidences_term_id_fkey"
      FOREIGN KEY ("term_id") REFERENCES "terms"("id")
      ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fee_evidences_session_id_fkey') THEN
    ALTER TABLE "fee_evidences"
      ADD CONSTRAINT "fee_evidences_session_id_fkey"
      FOREIGN KEY ("session_id") REFERENCES "academic_sessions"("id")
      ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS "subject_registrations" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "student_profile_id" UUID NOT NULL,
  "subject_id" UUID NOT NULL,
  "class_id" UUID NOT NULL,
  "term_id" UUID NOT NULL,
  "session_id" UUID NOT NULL,
  "status" "SubjectRegistrationStatus" NOT NULL DEFAULT 'REGISTERED',
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "subject_registrations_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "subject_registrations_student_profile_id_subject_id_term_id_session_id_key"
  ON "subject_registrations"("student_profile_id", "subject_id", "term_id", "session_id");
CREATE INDEX IF NOT EXISTS "subject_registrations_student_profile_id_term_id_session_id_status_idx"
  ON "subject_registrations"("student_profile_id", "term_id", "session_id", "status");

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'subject_registrations_student_profile_id_fkey') THEN
    ALTER TABLE "subject_registrations"
      ADD CONSTRAINT "subject_registrations_student_profile_id_fkey"
      FOREIGN KEY ("student_profile_id") REFERENCES "student_profiles"("id")
      ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'subject_registrations_subject_id_fkey') THEN
    ALTER TABLE "subject_registrations"
      ADD CONSTRAINT "subject_registrations_subject_id_fkey"
      FOREIGN KEY ("subject_id") REFERENCES "subjects"("id")
      ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'subject_registrations_class_id_fkey') THEN
    ALTER TABLE "subject_registrations"
      ADD CONSTRAINT "subject_registrations_class_id_fkey"
      FOREIGN KEY ("class_id") REFERENCES "classes"("id")
      ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'subject_registrations_term_id_fkey') THEN
    ALTER TABLE "subject_registrations"
      ADD CONSTRAINT "subject_registrations_term_id_fkey"
      FOREIGN KEY ("term_id") REFERENCES "terms"("id")
      ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'subject_registrations_session_id_fkey') THEN
    ALTER TABLE "subject_registrations"
      ADD CONSTRAINT "subject_registrations_session_id_fkey"
      FOREIGN KEY ("session_id") REFERENCES "academic_sessions"("id")
      ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS "notifications" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "recipient_user_id" UUID NOT NULL,
  "title" TEXT NOT NULL,
  "body" TEXT NOT NULL,
  "link" TEXT,
  "kind" TEXT,
  "metadata_json" JSONB,
  "read_at" TIMESTAMP(3),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "notifications_recipient_user_id_created_at_idx"
  ON "notifications"("recipient_user_id", "created_at");
CREATE INDEX IF NOT EXISTS "notifications_recipient_user_id_read_at_idx"
  ON "notifications"("recipient_user_id", "read_at");

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'notifications_recipient_user_id_fkey') THEN
    ALTER TABLE "notifications"
      ADD CONSTRAINT "notifications_recipient_user_id_fkey"
      FOREIGN KEY ("recipient_user_id") REFERENCES "users"("id")
      ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;
