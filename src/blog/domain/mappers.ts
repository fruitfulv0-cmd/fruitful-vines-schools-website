import { NotionPageMock, NotionBlockMock } from "../notion/types";
import { BlogPost, BlogPostCard } from "./types";
import { DEFAULT_BLOG_CATEGORY } from "./constants";

export function mapNotionPageToCard(page: NotionPageMock): BlogPostCard {
    const title = page.properties.Title?.title?.[0]?.plain_text || "Untitled";
    const slug = page.properties.Slug?.rich_text?.[0]?.plain_text || page.id;
    const excerpt = page.properties.Excerpt?.rich_text?.[0]?.plain_text || "";
    const publishedAt = page.properties["Published date"]?.date?.start || null;
    const tags = page.properties.Tags?.multi_select?.map((t) => t.name) || [];
    const author = page.properties.Author?.rich_text?.[0]?.plain_text || "Fruitful Vines";

    let thumbnailUrl: string | null = null;
    if (page.cover?.type === "external") {
        thumbnailUrl = page.cover.external?.url || null;
    } else if (page.cover?.type === "file") {
        thumbnailUrl = page.cover.file?.url || null;
    }

    return {
        id: page.id,
        title,
        slug,
        excerpt,
        publishedAt,
        modifiedAt: null,
        tags,
        thumbnailUrl,
        author,
        category: tags[0] || DEFAULT_BLOG_CATEGORY,
        featured: false,
    };
}

export function mapNotionPageToPost(page: NotionPageMock, blocks: NotionBlockMock[]): BlogPost {
    const card = mapNotionPageToCard(page);
    return {
        ...card,
        contentBlocks: blocks,
    };
}
