type Attempt = {
  count: number;
  windowStart: number;
  blockedUntil?: number;
};

const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 5;
const BLOCK_MS = 15 * 60 * 1000;

const attempts = new Map<string, Attempt>();

export function isLimited(key: string): boolean {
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

export function recordFailure(key: string) {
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

export function clearFailures(key: string) {
  attempts.delete(key);
}
