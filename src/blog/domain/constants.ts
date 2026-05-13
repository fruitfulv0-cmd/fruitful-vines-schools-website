export const BLOG_REVALIDATE_TAG = "blog-posts";

export const DEFAULT_BLOG_AUTHOR = "Fruitful Vines Schools";
export const DEFAULT_BLOG_CATEGORY = "News";
export const DEFAULT_BLOG_THUMBNAIL = "/assets/site/logos/Fruitful-Logo-1-300x240.webp";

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
