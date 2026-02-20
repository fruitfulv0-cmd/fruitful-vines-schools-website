// @ts-nocheck
import { describe, expect, test } from "bun:test";
import {
  announcementSchema,
  createPortalUserSchema,
  manualResultUploadSchema,
  parentStudentLinkSchema,
} from "@/lib/validation/schemas";

describe("portal validation schemas", () => {
  test("accepts valid portal user payload", () => {
    const parsed = createPortalUserSchema.safeParse({
      email: "admin@example.com",
      password: "StrongPass123",
      firstName: "Ada",
      lastName: "Lovelace",
      role: "admin",
    });

    expect(parsed.success).toBe(true);
  });

  test("rejects weak password for portal user payload", () => {
    const parsed = createPortalUserSchema.safeParse({
      email: "admin@example.com",
      password: "123",
      firstName: "Ada",
      lastName: "Lovelace",
      role: "admin",
    });

    expect(parsed.success).toBe(false);
  });

  test("validates UUID-only linking fields", () => {
    expect(
      parentStudentLinkSchema.safeParse({
        parentProfileId: crypto.randomUUID(),
        studentProfileId: crypto.randomUUID(),
      }).success
    ).toBe(true);

    expect(
      parentStudentLinkSchema.safeParse({
        parentProfileId: "parent-1",
        studentProfileId: "student-1",
      }).success
    ).toBe(false);
  });

  test("validates manual result upload selector IDs", () => {
    expect(
      manualResultUploadSchema.safeParse({
        classId: crypto.randomUUID(),
        subjectId: crypto.randomUUID(),
        termId: crypto.randomUUID(),
        sessionId: crypto.randomUUID(),
      }).success
    ).toBe(true);

    expect(
      manualResultUploadSchema.safeParse({
        classId: "x",
        subjectId: "y",
        termId: "z",
        sessionId: "w",
      }).success
    ).toBe(false);
  });

  test("rejects invalid announcement audience", () => {
    expect(
      announcementSchema.safeParse({
        title: "Notice",
        body: "A valid announcement body",
        audience: "ALL",
        category: "GENERAL",
      }).success
    ).toBe(true);

    expect(
      announcementSchema.safeParse({
        title: "Notice",
        body: "A valid announcement body",
        audience: "EVERYONE",
        category: "GENERAL",
      }).success
    ).toBe(false);
  });
});
