import { BlogPost, BlogPostCard } from "../domain/types";
import { mockNotion } from "../notion/mockNotion";
import { mapNotionPageToCard, mapNotionPageToPost } from "../domain/mappers";
import { thumbnailCache } from "../cache/thumbnailCache";
import { NotionBlockMock, NotionPageMock } from "../notion/types";

export const blogService = {
  listPublishedCards: async (): Promise<BlogPostCard[]> => {
    const pages = await mockNotion.listPublishedPages();
    const sorted = (pages as NotionPageMock[]).sort((a, b) => {
      const aDate = a.properties["Published date"]?.date?.start || "";
      const bDate = b.properties["Published date"]?.date?.start || "";
      return bDate.localeCompare(aDate);
    });

    return Promise.all(
      sorted.map(async (page) => {
        const card = mapNotionPageToCard(page);
        if (card.thumbnailUrl) {
          card.thumbnailUrl = await thumbnailCache.getStableUrl(card.thumbnailUrl, card.slug);
        }
        return card;
      })
    );
  },

  getPostBySlug: async (slug: string): Promise<BlogPost | null> => {
    const page = await mockNotion.getPageBySlug(slug);
    if (!page) return null;

    const blocks = await mockNotion.getBlocksByPageId(page.id);
    const post = mapNotionPageToPost(page, blocks as NotionBlockMock[]);

    if (post.thumbnailUrl) {
      post.thumbnailUrl = await thumbnailCache.getStableUrl(post.thumbnailUrl, post.slug);
    }

    return post;
  },
};
