import { describe, expect, test } from "bun:test";
import type { BlogPostCard } from "@/blog/domain/types";
import { DEFAULT_BLOG_THUMBNAIL } from "@/blog/domain/constants";
import { createValidationReport, validatePublishedCard } from "./validation";

function post(overrides: Partial<BlogPostCard> = {}): BlogPostCard {
  return {
    id: "post-1",
    title: "Admission Open",
    slug: "admission-open-2026",
    excerpt: "Applications are now open.",
    publishedAt: "2026-05-12",
    modifiedAt: "2026-05-13",
    tags: ["Admissions"],
    thumbnailUrl: "https://media.fruitfulvinesschools.com/blog/2026/05/admission-open-2026/thumbnail.webp",
    author: "Fruitful Vines Schools",
    category: "Admissions",
    featured: false,
    ...overrides,
  };
}

describe("Notion blog validation", () => {
  test("accepts a complete published post card", () => {
    const result = validatePublishedCard(post());

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.slug).toBe("admission-open-2026");
      expect(result.warnings).toEqual([]);
    }
  });

  test("excludes a post with an invalid slug", () => {
    const result = validatePublishedCard(post({ slug: "Admission Open 2026" }));

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.issue.problems).toContain("Slug must be lowercase kebab-case, e.g. admission-open-2026.");
    }
  });

  test("warns instead of excluding when thumbnail is missing", () => {
    const result = validatePublishedCard(post({ thumbnailUrl: DEFAULT_BLOG_THUMBNAIL }));

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.warnings).toContain("Missing Thumbnail; using the default branded image.");
    }
  });

  test("reports warning-only posts separately from excluded posts", () => {
    const report = createValidationReport(
      [post({ warnings: ["Missing category; using News."] })],
      [
        {
          id: "bad-post",
          title: "Bad Post",
          slug: null,
          problems: ["Missing slug."],
          warnings: [],
        },
      ]
    );

    expect(report.validPosts).toBe(1);
    expect(report.warningPosts).toHaveLength(1);
    expect(report.excludedPublishedPosts).toHaveLength(1);
  });
});
