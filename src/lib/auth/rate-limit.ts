import { query } from "@/lib/db/pool";

type Attempt = {
  count: number;
  windowStart: number;
  blockedUntil?: number;
};

const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 5;
const BLOCK_MS = 15 * 60 * 1000;
const WINDOW_SQL = "15 minutes";
const BLOCK_SQL = "15 minutes";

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
        blocked_until TIMESTAMPTZ
      )`
    ).then(() => {
      tableReady = true;
    });
  }
  await initPromise;
}

function memoryIsLimited(key: string): boolean {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry) return false;

  if (entry.blockedUntil && entry.blockedUntil > now) {
    return true;
  }

  if (entry.windowStart + WINDOW_MS < now) {
    attempts.delete(key);
    return false;
  }

  return false;
}

function memoryRecordFailure(key: string) {
  const now = Date.now();
  const entry = attempts.get(key);

  if (!entry || entry.windowStart + WINDOW_MS < now) {
    attempts.set(key, { count: 1, windowStart: now });
    return;
  }

  const nextCount = entry.count + 1;
  attempts.set(key, {
    ...entry,
    count: nextCount,
    blockedUntil: nextCount >= MAX_ATTEMPTS ? now + BLOCK_MS : entry.blockedUntil,
  });
}

function memoryClearFailures(key: string) {
  attempts.delete(key);
}

export async function isLimited(key: string): Promise<boolean> {
  try {
    await ensureTable();
    const rows = await query<{ blocked_until: string | null; window_start: string }>(
      "SELECT blocked_until, window_start FROM auth_attempts WHERE key = $1",
      [key]
    );
    const entry = rows[0];
    if (!entry) return false;

    const now = Date.now();
    const blockedUntil = entry.blocked_until ? new Date(entry.blocked_until).getTime() : null;
    const windowStart = new Date(entry.window_start).getTime();

    if (blockedUntil && blockedUntil > now) {
      return true;
    }

    if (windowStart + WINDOW_MS < now) {
      await query("DELETE FROM auth_attempts WHERE key = $1", [key]);
      return false;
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
           WHEN auth_attempts.window_start < NOW() - INTERVAL '${WINDOW_SQL}' THEN 1
           ELSE auth_attempts.count + 1
         END,
         window_start = CASE
           WHEN auth_attempts.window_start < NOW() - INTERVAL '${WINDOW_SQL}' THEN NOW()
           ELSE auth_attempts.window_start
         END,
         blocked_until = CASE
           WHEN (
             CASE
               WHEN auth_attempts.window_start < NOW() - INTERVAL '${WINDOW_SQL}' THEN 1
               ELSE auth_attempts.count + 1
             END
           ) >= ${MAX_ATTEMPTS}
           THEN NOW() + INTERVAL '${BLOCK_SQL}'
           ELSE auth_attempts.blocked_until
         END`,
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
