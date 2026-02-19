// @ts-nocheck
import { describe, expect, test } from "bun:test";
import { clearFailures, isLimited, recordFailure } from "@/lib/auth/rate-limit";

describe("auth rate-limit", () => {
  test("does not limit before threshold", async () => {
    const key = `k-${crypto.randomUUID()}`;

    expect(await isLimited(key)).toBe(false);
    for (let i = 0; i < 4; i += 1) {
      await recordFailure(key);
      expect(await isLimited(key)).toBe(false);
    }
  });

  test("limits after max failures and can be cleared", async () => {
    const key = `k-${crypto.randomUUID()}`;

    for (let i = 0; i < 5; i += 1) {
      await recordFailure(key);
    }

    expect(await isLimited(key)).toBe(true);
    await clearFailures(key);
    expect(await isLimited(key)).toBe(false);
  });
});
