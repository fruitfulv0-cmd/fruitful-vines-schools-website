DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_enum
    WHERE enumlabel = 'super_admin'
      AND enumtypid = to_regtype('public."Role"')
  ) THEN
    ALTER TYPE "Role" ADD VALUE 'super_admin' BEFORE 'admin';
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_enum
    WHERE enumlabel = 'hod'
      AND enumtypid = to_regtype('public."Role"')
  ) THEN
    ALTER TYPE "Role" ADD VALUE 'hod' AFTER 'admin';
  END IF;
END $$;
