DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_type
    WHERE typname = 'ResultBatchStatus'
  ) THEN
    CREATE TYPE "ResultBatchStatus" AS ENUM ('DRAFT', 'APPROVED', 'PUBLISHED');
  END IF;
END $$;

ALTER TABLE "result_batch_uploads"
  ADD COLUMN IF NOT EXISTS "status" "ResultBatchStatus" NOT NULL DEFAULT 'DRAFT',
  ADD COLUMN IF NOT EXISTS "reviewed_by_user_id" UUID,
  ADD COLUMN IF NOT EXISTS "published_by_user_id" UUID,
  ADD COLUMN IF NOT EXISTS "reviewed_at" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "published_at" TIMESTAMP(3);

ALTER TABLE "results"
  ADD COLUMN IF NOT EXISTS "batch_upload_id" UUID;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'result_batch_uploads_reviewed_by_user_id_fkey'
  ) THEN
    ALTER TABLE "result_batch_uploads"
      ADD CONSTRAINT "result_batch_uploads_reviewed_by_user_id_fkey"
      FOREIGN KEY ("reviewed_by_user_id") REFERENCES "users"("id")
      ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'result_batch_uploads_published_by_user_id_fkey'
  ) THEN
    ALTER TABLE "result_batch_uploads"
      ADD CONSTRAINT "result_batch_uploads_published_by_user_id_fkey"
      FOREIGN KEY ("published_by_user_id") REFERENCES "users"("id")
      ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'results_batch_upload_id_fkey'
  ) THEN
    ALTER TABLE "results"
      ADD CONSTRAINT "results_batch_upload_id_fkey"
      FOREIGN KEY ("batch_upload_id") REFERENCES "result_batch_uploads"("id")
      ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS "result_batch_uploads_status_created_at_idx"
  ON "result_batch_uploads"("status", "created_at");

CREATE INDEX IF NOT EXISTS "results_batch_upload_id_idx"
  ON "results"("batch_upload_id");
