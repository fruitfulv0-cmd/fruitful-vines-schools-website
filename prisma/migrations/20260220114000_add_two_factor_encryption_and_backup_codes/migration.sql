ALTER TABLE "users"
  ADD COLUMN IF NOT EXISTS "two_factor_secret_encrypted" TEXT,
  ADD COLUMN IF NOT EXISTS "two_factor_verified_at" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "two_factor_backup_codes_hashed" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
