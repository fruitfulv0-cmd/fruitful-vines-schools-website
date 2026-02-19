// @ts-nocheck
import { describe, expect, test } from "bun:test";
import { hasRole } from "@/lib/auth/rbac";

describe("rbac helpers", () => {
  test("hasRole returns true when role is in allowed list", () => {
    expect(hasRole("admin", ["admin", "teacher"])).toBe(true);
    expect(hasRole("teacher", ["admin", "teacher"])).toBe(true);
  });

  test("hasRole returns false when role is missing or not allowed", () => {
    expect(hasRole(undefined, ["admin"])).toBe(false);
    expect(hasRole("student", ["admin", "teacher"])).toBe(false);
  });
});
