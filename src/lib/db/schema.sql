-- ═══════════════════════════════════════════════════════════════════════════
-- Fruitful Vines – Reference Schema
-- ═══════════════════════════════════════════════════════════════════════════

-- Extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ── Roles enum ───────────────────────────────────────────────────────────────
CREATE TYPE user_role AS ENUM ('super_admin', 'admin', 'hod', 'teacher', 'student', 'parent');

-- ── Users ────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email       TEXT UNIQUE NOT NULL,
  password    TEXT NOT NULL,           -- bcrypt hash
  role        user_role NOT NULL DEFAULT 'student',
  first_name  TEXT NOT NULL,
  last_name   TEXT NOT NULL,
  phone       TEXT,
  avatar_url  TEXT,
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Students ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS students (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  admission_no    TEXT UNIQUE NOT NULL,
  date_of_birth   DATE,
  gender          TEXT,
  address         TEXT,
  class_id        UUID,
  enrolled_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Parents ──────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS parents (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  occupation  TEXT
);

CREATE TABLE IF NOT EXISTS student_parents (
  student_id  UUID REFERENCES students(id) ON DELETE CASCADE,
  parent_id   UUID REFERENCES parents(id) ON DELETE CASCADE,
  relationship TEXT NOT NULL DEFAULT 'parent',
  PRIMARY KEY (student_id, parent_id)
);

-- ── Teachers ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS teachers (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  employee_no     TEXT UNIQUE NOT NULL,
  qualification   TEXT,
  date_of_join    DATE
);

-- ── Academic terms ───────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS terms (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,           -- e.g. "First Term 2024/2025"
  start_date  DATE NOT NULL,
  end_date    DATE NOT NULL,
  is_current  BOOLEAN NOT NULL DEFAULT FALSE
);

-- ── Classes ──────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS classes (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,           -- e.g. "JSS 1A"
  level       TEXT NOT NULL,           -- crèche | nursery | primary | college
  teacher_id  UUID REFERENCES teachers(id) ON DELETE SET NULL,
  term_id     UUID REFERENCES terms(id) ON DELETE SET NULL
);

ALTER TABLE students ADD CONSTRAINT students_class_fk
  FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE SET NULL;

-- ── Subjects ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS subjects (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  code        TEXT UNIQUE NOT NULL,
  class_id    UUID REFERENCES classes(id) ON DELETE CASCADE,
  teacher_id  UUID REFERENCES teachers(id) ON DELETE SET NULL
);

-- ── Attendance ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS attendance (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id  UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  class_id    UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  date        DATE NOT NULL,
  status      TEXT NOT NULL CHECK (status IN ('present', 'absent', 'late', 'excused')),
  recorded_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (student_id, date)
);

-- ── Results / Grades ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS results (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id    UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  subject_id    UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  term_id       UUID NOT NULL REFERENCES terms(id) ON DELETE CASCADE,
  ca_score      NUMERIC(5,2),
  exam_score    NUMERIC(5,2),
  total_score   NUMERIC(5,2) GENERATED ALWAYS AS (COALESCE(ca_score,0) + COALESCE(exam_score,0)) STORED,
  grade         TEXT,
  comment       TEXT,
  recorded_by   UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Fees ─────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS fee_types (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  amount      NUMERIC(12,2) NOT NULL,
  term_id     UUID REFERENCES terms(id) ON DELETE SET NULL,
  level       TEXT
);

CREATE TABLE IF NOT EXISTS payments (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id      UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  fee_type_id     UUID NOT NULL REFERENCES fee_types(id) ON DELETE RESTRICT,
  amount_paid     NUMERIC(12,2) NOT NULL,
  payment_method  TEXT NOT NULL DEFAULT 'cash',
  reference       TEXT,
  paid_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  recorded_by     UUID REFERENCES users(id) ON DELETE SET NULL
);

-- ── Announcements ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS announcements (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title       TEXT NOT NULL,
  body        TEXT NOT NULL,
  target_role user_role[],             -- NULL = everyone
  author_id   UUID REFERENCES users(id) ON DELETE SET NULL,
  published   BOOLEAN NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── File metadata ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS files (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  r2_key      TEXT UNIQUE NOT NULL,
  filename    TEXT NOT NULL,
  mime_type   TEXT,
  size_bytes  BIGINT,
  uploaded_by UUID REFERENCES users(id) ON DELETE SET NULL,
  entity_type TEXT,                    -- 'student' | 'result' | etc.
  entity_id   UUID,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Audit log ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS audit_logs (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID REFERENCES users(id) ON DELETE SET NULL,
  action      TEXT NOT NULL,
  entity_type TEXT,
  entity_id   UUID,
  meta        JSONB,
  ip_address  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Blog cache (Notion mirror) ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS blog_cache (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notion_page_id  TEXT UNIQUE NOT NULL,
  slug            TEXT UNIQUE NOT NULL,
  title           TEXT NOT NULL,
  excerpt         TEXT,
  cover_url       TEXT,
  tags            TEXT[],
  author          TEXT,
  published_at    TIMESTAMPTZ,
  last_synced_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  content_json    JSONB        -- optional: cached Notion blocks
);

-- ── Indexes ──────────────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_attendance_student ON attendance(student_id, date);
CREATE INDEX IF NOT EXISTS idx_results_student    ON results(student_id, term_id);
CREATE INDEX IF NOT EXISTS idx_payments_student   ON payments(student_id);
CREATE INDEX IF NOT EXISTS idx_blog_slug          ON blog_cache(slug);
CREATE INDEX IF NOT EXISTS idx_audit_entity       ON audit_logs(entity_type, entity_id);

-- ── updated_at trigger ───────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated       BEFORE UPDATE ON users           FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_announcements_updated BEFORE UPDATE ON announcements FOR EACH ROW EXECUTE FUNCTION update_updated_at();
