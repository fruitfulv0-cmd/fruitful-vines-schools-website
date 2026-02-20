import { query } from "@/lib/db/pool";

type Attempt = {
  count: number;
  isLocked?: boolean;
};

const MAX_ATTEMPTS = 5;

const attempts = new Map<string, Attempt>();

let tableReady = false;
let initPromise: Promise<void> | null = null;

async function ensureTable() {
  if (tableReady) return;
  if (!initPromise) {
    initPromise = query(
      `CREATE TABLE IF NOT EXISTS auth_attempts (
        key TEXT PRIMARY KEY,
        count INTEGER NOT NULL DEFAULT 0,
        window_start TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        blocked_until TIMESTAMPTZ,
        is_locked BOOLEAN NOT NULL DEFAULT FALSE
      )`
    )
      .then(async () => {
        await query(
          `ALTER TABLE auth_attempts
           ADD COLUMN IF NOT EXISTS is_locked BOOLEAN NOT NULL DEFAULT FALSE`
        );
        tableReady = true;
      });
  }
  await initPromise;
}

function memoryIsLimited(key: string): boolean {
  const entry = attempts.get(key);
  if (!entry) return false;
  return Boolean(entry.isLocked);
}

function memoryRecordFailure(key: string) {
  const entry = attempts.get(key);

  if (!entry) {
    attempts.set(key, { count: 1, isLocked: false });
    return;
  }

  if (entry.isLocked) return;

  const nextCount = entry.count + 1;
  attempts.set(key, {
    count: nextCount,
    isLocked: nextCount >= MAX_ATTEMPTS,
  });
}

function memoryClearFailures(key: string) {
  attempts.delete(key);
}

export async function isLimited(key: string): Promise<boolean> {
  try {
    await ensureTable();
    const rows = await query<{ is_locked: boolean | null; blocked_until: string | null }>(
      "SELECT is_locked, blocked_until FROM auth_attempts WHERE key = $1",
      [key]
    );
    const entry = rows[0];
    if (!entry) return false;

    if (entry.is_locked) return true;

    // Backward compatibility for old temporary lock rows.
    if (entry.blocked_until && new Date(entry.blocked_until).getTime() > Date.now()) {
      return true;
    }
    return false;
  } catch {
    return memoryIsLimited(key);
  }
}

export async function recordFailure(key: string): Promise<void> {
  try {
    await ensureTable();
    await query(
      `INSERT INTO auth_attempts (key, count, window_start, blocked_until)
       VALUES ($1, 1, NOW(), NULL)
       ON CONFLICT (key) DO UPDATE SET
         count = CASE
           WHEN auth_attempts.is_locked THEN auth_attempts.count
           ELSE auth_attempts.count + 1
         END,
         is_locked = CASE
           WHEN auth_attempts.is_locked THEN TRUE
           WHEN auth_attempts.count + 1 >= ${MAX_ATTEMPTS} THEN TRUE
           ELSE FALSE
         END,
         blocked_until = NULL`,
      [key]
    );
  } catch {
    memoryRecordFailure(key);
  }
}

export async function clearFailures(key: string): Promise<void> {
  try {
    await ensureTable();
    await query("DELETE FROM auth_attempts WHERE key = $1", [key]);
  } catch {
    memoryClearFailures(key);
  }
}

export async function clearFailuresByEmail(email: string): Promise<void> {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return;
  try {
    await ensureTable();
    await query(
      "DELETE FROM auth_attempts WHERE key = $1 OR key LIKE $2",
      [normalized, `${normalized}:%`]
    );
  } catch {
    memoryClearFailures(normalized);
  }
}
