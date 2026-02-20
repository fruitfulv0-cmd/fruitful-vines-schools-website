DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM pg_type
    WHERE typname = 'AnnouncementAudience'
  ) THEN
    IF NOT EXISTS (
      SELECT 1
      FROM pg_enum
      WHERE enumtypid = '"AnnouncementAudience"'::regtype
        AND enumlabel = 'PTA'
    ) THEN
      ALTER TYPE "AnnouncementAudience" ADD VALUE 'PTA';
    END IF;

    IF NOT EXISTS (
      SELECT 1
      FROM pg_enum
      WHERE enumtypid = '"AnnouncementAudience"'::regtype
        AND enumlabel = 'BOARD'
    ) THEN
      ALTER TYPE "AnnouncementAudience" ADD VALUE 'BOARD';
    END IF;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'AnnouncementCategory') THEN
    CREATE TYPE "AnnouncementCategory" AS ENUM ('GENERAL', 'PTA', 'BOARD', 'EXAM', 'ACTIVITY', 'SCHOLARSHIP');
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'ScheduleEventCategory') THEN
    CREATE TYPE "ScheduleEventCategory" AS ENUM ('EXAM', 'ACTIVITY');
  END IF;
END $$;

ALTER TABLE "users"
  ADD COLUMN IF NOT EXISTS "two_factor_enabled" BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS "two_factor_secret" TEXT;

ALTER TABLE "academic_sessions"
  ADD COLUMN IF NOT EXISTS "is_archived" BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE "terms"
  ADD COLUMN IF NOT EXISTS "is_archived" BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE "classes"
  ADD COLUMN IF NOT EXISTS "department_id" UUID;

ALTER TABLE "announcements"
  ADD COLUMN IF NOT EXISTS "category" "AnnouncementCategory" NOT NULL DEFAULT 'GENERAL';

CREATE TABLE IF NOT EXISTS "departments" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "name" TEXT NOT NULL,
  "description" TEXT,
  "hod_user_id" UUID,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "departments_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "departments_name_key" ON "departments"("name");
CREATE UNIQUE INDEX IF NOT EXISTS "departments_hod_user_id_key" ON "departments"("hod_user_id");

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'departments_hod_user_id_fkey') THEN
    ALTER TABLE "departments"
      ADD CONSTRAINT "departments_hod_user_id_fkey"
      FOREIGN KEY ("hod_user_id") REFERENCES "users"("id")
      ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'classes_department_id_fkey') THEN
    ALTER TABLE "classes"
      ADD CONSTRAINT "classes_department_id_fkey"
      FOREIGN KEY ("department_id") REFERENCES "departments"("id")
      ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS "schedule_events" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "title" TEXT NOT NULL,
  "description" TEXT,
  "category" "ScheduleEventCategory" NOT NULL,
  "event_date" TIMESTAMP(3) NOT NULL,
  "session_id" UUID NOT NULL,
  "term_id" UUID,
  "class_id" UUID,
  "created_by_id" UUID,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "schedule_events_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "schedule_events_event_date_category_idx" ON "schedule_events"("event_date", "category");

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'schedule_events_session_id_fkey') THEN
    ALTER TABLE "schedule_events"
      ADD CONSTRAINT "schedule_events_session_id_fkey"
      FOREIGN KEY ("session_id") REFERENCES "academic_sessions"("id")
      ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'schedule_events_term_id_fkey') THEN
    ALTER TABLE "schedule_events"
      ADD CONSTRAINT "schedule_events_term_id_fkey"
      FOREIGN KEY ("term_id") REFERENCES "terms"("id")
      ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'schedule_events_class_id_fkey') THEN
    ALTER TABLE "schedule_events"
      ADD CONSTRAINT "schedule_events_class_id_fkey"
      FOREIGN KEY ("class_id") REFERENCES "classes"("id")
      ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'schedule_events_created_by_id_fkey') THEN
    ALTER TABLE "schedule_events"
      ADD CONSTRAINT "schedule_events_created_by_id_fkey"
      FOREIGN KEY ("created_by_id") REFERENCES "users"("id")
      ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;
