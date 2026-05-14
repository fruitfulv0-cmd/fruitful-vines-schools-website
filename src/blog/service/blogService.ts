import { BlogPost, BlogPostCard } from "../domain/types";
import { unstable_cache } from "next/cache";
import { BLOG_REVALIDATE_SECONDS, BLOG_REVALIDATE_TAG } from "../domain/constants";
import { notionRepository } from "../notion/notionRepository";

export const blogService = {
  listPublishedCards: async (): Promise<BlogPostCard[]> => {
    return unstable_cache(
      () => notionRepository.listPublishedCards(),
      ["blog-posts-v2"],
      { revalidate: BLOG_REVALIDATE_SECONDS, tags: [BLOG_REVALIDATE_TAG] }
    )();
  },

  getPostBySlug: async (slug: string): Promise<BlogPost | null> => {
    return unstable_cache(
      () => notionRepository.getPostBySlug(slug),
      ["blog-post", slug],
      { revalidate: BLOG_REVALIDATE_SECONDS, tags: [BLOG_REVALIDATE_TAG, `blog-post:${slug}`] }
    )();
  },

  validatePublishedPosts: () => notionRepository.validatePublishedPosts(),
};
