DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'RegistrationRequestStatus') THEN
    CREATE TYPE "public"."RegistrationRequestStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');
  END IF;
END $$;

ALTER TABLE "public"."users"
  ADD COLUMN IF NOT EXISTS "must_change_password" BOOLEAN NOT NULL DEFAULT false;

CREATE TABLE IF NOT EXISTS "public"."registration_requests" (
  "id" UUID NOT NULL,
  "email" TEXT NOT NULL,
  "first_name" TEXT NOT NULL,
  "last_name" TEXT NOT NULL,
  "phone" TEXT,
  "ward_name" TEXT,
  "ward_admission_number" TEXT,
  "ward_class" TEXT,
  "notes" TEXT,
  "assigned_role" "public"."Role",
  "status" "public"."RegistrationRequestStatus" NOT NULL DEFAULT 'PENDING',
  "acknowledged_at" TIMESTAMP(3),
  "reviewed_by_user_id" UUID,
  "approved_user_id" UUID,
  "review_comment" TEXT,
  "reviewed_at" TIMESTAMP(3),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "registration_requests_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "registration_requests_email_status_idx"
  ON "public"."registration_requests"("email", "status");
CREATE INDEX IF NOT EXISTS "registration_requests_status_created_at_idx"
  ON "public"."registration_requests"("status", "created_at");

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'registration_requests_reviewed_by_user_id_fkey') THEN
    ALTER TABLE "public"."registration_requests"
      ADD CONSTRAINT "registration_requests_reviewed_by_user_id_fkey"
      FOREIGN KEY ("reviewed_by_user_id") REFERENCES "public"."users"("id")
      ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'registration_requests_approved_user_id_fkey') THEN
    ALTER TABLE "public"."registration_requests"
      ADD CONSTRAINT "registration_requests_approved_user_id_fkey"
      FOREIGN KEY ("approved_user_id") REFERENCES "public"."users"("id")
      ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;
