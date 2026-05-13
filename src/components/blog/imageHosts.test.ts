import { describe, expect, test } from "bun:test";
import { shouldBypassImageOptimization } from "./imageHosts";

describe("blog image host handling", () => {
  test("bypasses optimization for Notion-hosted proxy images", () => {
    expect(
      shouldBypassImageOptimization(
        "https://www.notion.so/image/attachment%3Atest.png?table=block&id=abc"
      )
    ).toBe(true);
  });

  test("bypasses optimization for signed Notion S3 file URLs", () => {
    expect(
      shouldBypassImageOptimization(
        "https://prod-files-secure.s3.us-west-2.amazonaws.com/workspace-id/file-id/test.png?X-Amz-Algorithm=AWS4-HMAC-SHA256"
      )
    ).toBe(true);
  });

  test("does not bypass optimization for local assets or R2 media", () => {
    expect(shouldBypassImageOptimization("/assets/logos/favicon.png")).toBe(false);
    expect(
      shouldBypassImageOptimization(
        "https://media.fruitfulvineschools.org/blog/2026/05/admission-open/thumbnail.webp"
      )
    ).toBe(false);
  });
});
