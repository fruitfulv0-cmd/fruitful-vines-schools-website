// @ts-nocheck
import { describe, expect, test } from "bun:test";
import { summarizeScores } from "@/lib/portal/results";

describe("results helpers", () => {
  test("returns zero summary for empty scores", () => {
    expect(summarizeScores([])).toEqual({ total: 0, average: 0 });
  });

  test("calculates total and average", () => {
    const summary = summarizeScores([40, 60, 80]);
    expect(summary.total).toBe(180);
    expect(summary.average).toBe(60);
  });
});
