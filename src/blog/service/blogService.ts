import { BlogPost, BlogPostCard } from "../domain/types";
import { unstable_cache } from "next/cache";
import { BLOG_REVALIDATE_SECONDS, BLOG_REVALIDATE_TAG } from "../domain/constants";
import { notionRepository } from "../notion/notionRepository";

const isDevelopment = process.env.NODE_ENV !== "production";

export const blogService = {
  listPublishedCards: async (): Promise<BlogPostCard[]> => {
    if (isDevelopment) {
      return notionRepository.listPublishedCards();
    }

    return unstable_cache(
      () => notionRepository.listPublishedCards(),
      ["blog-posts-v2"],
      { revalidate: BLOG_REVALIDATE_SECONDS, tags: [BLOG_REVALIDATE_TAG] }
    )();
  },

  getPostBySlug: async (slug: string): Promise<BlogPost | null> => {
    if (isDevelopment) {
      return notionRepository.getPostBySlug(slug);
    }

    return unstable_cache(
      () => notionRepository.getPostBySlug(slug),
      ["blog-post", slug],
      { revalidate: BLOG_REVALIDATE_SECONDS, tags: [BLOG_REVALIDATE_TAG, `blog-post:${slug}`] }
    )();
  },

  validatePublishedPosts: () => notionRepository.validatePublishedPosts(),
};
