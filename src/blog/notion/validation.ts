import type { BlogPostCard } from "@/blog/domain/types";
import { DEFAULT_BLOG_THUMBNAIL, SLUG_PATTERN } from "@/blog/domain/constants";

export type BlogValidationIssue = {
  id: string;
  title: string;
  slug: string | null;
  problems: string[];
  warnings: string[];
};

export type BlogValidationReport = {
  validPosts: number;
  excludedPublishedPosts: BlogValidationIssue[];
  warningPosts: BlogValidationIssue[];
};

export type ValidationResult<T> =
  | { ok: true; value: T; warnings: string[] }
  | { ok: false; issue: BlogValidationIssue };

function isAllowedThumbnailUrl(url: string): boolean {
  const publicUrl = process.env.R2_PUBLIC_URL;
  if (!publicUrl) return true;

  try {
    const allowedHost = new URL(publicUrl).hostname;
    return new URL(url).hostname === allowedHost;
  } catch {
    return false;
  }
}

export function validatePublishedCard(card: BlogPostCard): ValidationResult<BlogPostCard> {
  const problems: string[] = [];
  const warnings = [...(card.warnings || [])];

  if (!card.title || card.title === "Untitled") problems.push("Missing title.");
  if (!card.slug) problems.push("Missing slug.");
  if (card.slug && !SLUG_PATTERN.test(card.slug)) {
    problems.push("Slug must be lowercase kebab-case, e.g. admission-open-2026.");
  }
  if (!card.publishedAt) problems.push("Missing Published Date.");

  if (!card.excerpt && !warnings.includes("Missing excerpt; using a fallback summary.")) {
    warnings.push("Missing excerpt; using a fallback summary.");
  }
  if ((!card.thumbnailUrl || card.thumbnailUrl === DEFAULT_BLOG_THUMBNAIL) && !warnings.includes("Missing Thumbnail URL; using the default branded image.")) {
    warnings.push("Missing Thumbnail URL; using the default branded image.");
  } else if (card.thumbnailUrl && !isAllowedThumbnailUrl(card.thumbnailUrl)) {
    warnings.push("Thumbnail URL is not hosted on the configured R2 public domain.");
  }

  if (problems.length > 0) {
    return {
      ok: false,
      issue: {
        id: card.id,
        title: card.title || "Untitled",
        slug: card.slug || null,
        problems,
        warnings,
      },
    };
  }

  return { ok: true, value: { ...card, warnings }, warnings };
}

export function createValidationReport(cards: BlogPostCard[], excluded: BlogValidationIssue[]): BlogValidationReport {
  const warningPosts = cards
    .filter((post) => post.warnings && post.warnings.length > 0)
    .map((post) => ({
      id: post.id,
      title: post.title,
      slug: post.slug,
      problems: [],
      warnings: post.warnings || [],
    }));

  return {
    validPosts: cards.length,
    excludedPublishedPosts: excluded,
    warningPosts,
  };
}
