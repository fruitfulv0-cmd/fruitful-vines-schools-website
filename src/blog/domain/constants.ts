import { SITE_R2_URL } from "@/lib/seo/site";

export const BLOG_REVALIDATE_TAG = "blog-posts";
export const BLOG_REVALIDATE_SECONDS = 3600;

export const DEFAULT_BLOG_AUTHOR = "Fruitful Vines Schools";
export const DEFAULT_BLOG_CATEGORY = "News";
export const DEFAULT_BLOG_THUMBNAIL = `${SITE_R2_URL}/site/logos/Fruitful-Logo-1-300x240.webp`;

export const BLOG_CATEGORIES = [
  "News",
  "Events",
  "Admissions",
  "Academics",
  "Awards",
  "Community",
] as const;

export const BLOG_STATUSES = ["Draft", "Review", "Published", "Archived"] as const;

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
