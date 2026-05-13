import type {
  BlockObjectResponse,
  PageObjectResponse,
  PartialPageObjectResponse,
} from "@notionhq/client/build/src/api-endpoints";
import type { BlogPost, BlogPostCard } from "@/blog/domain/types";
import {
  DEFAULT_BLOG_AUTHOR,
  DEFAULT_BLOG_CATEGORY,
  DEFAULT_BLOG_THUMBNAIL,
} from "@/blog/domain/constants";
import { getNotionClient, getNotionContentSourceId } from "./client";
import {
  BlogValidationIssue,
  createValidationReport,
  validatePublishedCard,
  type BlogValidationReport,
} from "./validation";

type NotionPage = PageObjectResponse | PartialPageObjectResponse;
type PropertyValue = PageObjectResponse["properties"][string];

function isFullPage(page: NotionPage): page is PageObjectResponse {
  return "properties" in page;
}

function plainText(items: Array<{ plain_text?: string }> | undefined): string {
  return items?.map((item) => item.plain_text || "").join("").trim() || "";
}

function getTitle(property: PropertyValue | undefined): string {
  return property?.type === "title" ? plainText(property.title) : "";
}

function getRichText(property: PropertyValue | undefined): string {
  return property?.type === "rich_text" ? plainText(property.rich_text) : "";
}

function getUrl(property: PropertyValue | undefined): string | null {
  return property?.type === "url" ? property.url : null;
}

function getDate(property: PropertyValue | undefined): string | null {
  return property?.type === "date" ? property.date?.start || null : null;
}

function getSelectName(property: PropertyValue | undefined): string {
  if (property?.type === "select") return property.select?.name || "";
  if (property?.type === "status") return property.status?.name || "";
  return "";
}

function getCheckbox(property: PropertyValue | undefined): boolean {
  return property?.type === "checkbox" ? property.checkbox : false;
}

function getCoverUrl(page: PageObjectResponse): string | null {
  if (!page.cover) return null;
  if (page.cover.type === "external") return page.cover.external.url;
  if (page.cover.type === "file") return page.cover.file.url;
  return null;
}

const PARAGRAPH_IMAGE_URL_PATTERN = /^https?:\/\/\S+\.(avif|gif|jpe?g|png|svg|webp)(\?\S*)?$/i;

function getFirstImageUrl(blocks: BlockObjectResponse[] | undefined): string | null {
  if (!blocks) return null;

  for (const block of blocks) {
    if (block.type === "image") {
      if (block.image.type === "external") return block.image.external?.url || null;
      if (block.image.type === "file") return block.image.file?.url || null;
    }
    if (block.type === "paragraph") {
      const items = block.paragraph.rich_text;
      if (items.length === 1) {
        const item = items[0] as { plain_text?: string; href?: string | null };
        const candidate = item.href?.trim() || item.plain_text?.trim() || "";
        if (PARAGRAPH_IMAGE_URL_PATTERN.test(candidate)) return candidate;
      }
    }
  }
  return null;
}

function excerptFromBlocks(blocks: BlockObjectResponse[]): string {
  const paragraph = blocks.find((block) => block.type === "paragraph");
  if (!paragraph || paragraph.type !== "paragraph") return "Read the latest update from Fruitful Vines Schools.";

  const text = plainText(paragraph.paragraph.rich_text);
  if (!text) return "Read the latest update from Fruitful Vines Schools.";
  return text.length > 180 ? `${text.slice(0, 177).trim()}...` : text;
}

function mapPageToCard(page: PageObjectResponse, blocks?: BlockObjectResponse[]): BlogPostCard {
  const title = getTitle(page.properties.Title) || "Untitled";
  const slug = getRichText(page.properties.Slug);
  const explicitExcerpt = getRichText(page.properties.Excerpt);
  const author = getRichText(page.properties.Author);
  const category = getSelectName(page.properties.Category);
  const explicitThumbnailUrl = getUrl(page.properties["Thumbnail URL"]);
  const firstBodyImageUrl = getFirstImageUrl(blocks);
  const coverUrl = getCoverUrl(page);
  const thumbnailUrl = explicitThumbnailUrl || firstBodyImageUrl || coverUrl || DEFAULT_BLOG_THUMBNAIL;
  const thumbnailSource = explicitThumbnailUrl
    ? "explicit"
    : firstBodyImageUrl
      ? "body-image"
      : coverUrl
        ? "cover"
        : "default";
  const warnings = [
    !explicitExcerpt ? "Missing excerpt; using a fallback summary." : null,
    !explicitThumbnailUrl && !firstBodyImageUrl && !coverUrl
      ? "Missing Thumbnail URL; using the default branded image."
      : null,
    !author ? "Missing author; using Fruitful Vines Schools." : null,
    !category ? "Missing category; using News." : null,
  ].filter((warning): warning is string => Boolean(warning));

  return {
    id: page.id,
    title,
    slug,
    excerpt: explicitExcerpt || (blocks ? excerptFromBlocks(blocks) : ""),
    publishedAt: getDate(page.properties["Published Date"]),
    tags: [category || DEFAULT_BLOG_CATEGORY],
    thumbnailUrl,
    author: author || DEFAULT_BLOG_AUTHOR,
    category: category || DEFAULT_BLOG_CATEGORY,
    featured: getCheckbox(page.properties.Featured),
    thumbnailSource,
    warnings,
  };
}

async function queryPagesWithFilter(filterKind: "status" | "select"): Promise<NotionPage[]> {
  const notion = getNotionClient() as any;
  const source = getNotionContentSourceId();
  const query = {
    filter: {
      property: "Status",
      [filterKind]: { equals: "Published" },
    },
    sorts: [
      {
        property: "Published Date",
        direction: "descending",
      },
    ],
    page_size: 100,
  };

  if (source.kind === "data_source" && notion.dataSources?.query) {
    const response = await notion.dataSources.query({ data_source_id: source.id, ...query });
    return response.results as NotionPage[];
  }

  const response = await notion.databases.query({ database_id: source.id, ...query });
  return response.results as NotionPage[];
}

async function queryPublishedPages(): Promise<PageObjectResponse[]> {
  try {
    const results = await queryPagesWithFilter("status");
    return results.filter(isFullPage);
  } catch (error) {
    const results = await queryPagesWithFilter("select");
    return results.filter(isFullPage);
  }
}

async function fetchBlocks(pageId: string): Promise<BlockObjectResponse[]> {
  const notion = getNotionClient();
  const blocks: BlockObjectResponse[] = [];
  let start_cursor: string | undefined;

  do {
    const response = await notion.blocks.children.list({
      block_id: pageId,
      start_cursor,
      page_size: 100,
    });
    blocks.push(...response.results.filter((block): block is BlockObjectResponse => "type" in block));
    start_cursor = response.next_cursor || undefined;
  } while (start_cursor);

  return blocks;
}

async function listPublishedInternal(includeBlocks = false): Promise<{
  posts: BlogPostCard[];
  excluded: BlogValidationIssue[];
}> {
  const pages = await queryPublishedPages();
  const posts: BlogPostCard[] = [];
  const excluded: BlogValidationIssue[] = [];
  const seenSlugs = new Set<string>();

  for (const page of pages) {
    const blocks = includeBlocks ? await fetchBlocks(page.id) : undefined;
    const card = mapPageToCard(page, blocks);
    const validation = validatePublishedCard(card);

    if (!validation.ok) {
      excluded.push(validation.issue);
      continue;
    }

    if (seenSlugs.has(validation.value.slug)) {
      excluded.push({
        id: validation.value.id,
        title: validation.value.title,
        slug: validation.value.slug,
        problems: ["Duplicate slug. Slugs must be unique by editorial process."],
        warnings: validation.warnings,
      });
      continue;
    }

    seenSlugs.add(validation.value.slug);
    posts.push(validation.value);
  }

  return { posts, excluded };
}

export const notionRepository = {
  async listPublishedCards(): Promise<BlogPostCard[]> {
    const { posts } = await listPublishedInternal(true);
    return posts;
  },

  async getPostBySlug(slug: string): Promise<BlogPost | null> {
    const { posts } = await listPublishedInternal(false);
    const card = posts.find((post) => post.slug === slug);
    if (!card) return null;

    const notion = getNotionClient();
    const page = await notion.pages.retrieve({ page_id: card.id });
    if (!("properties" in page)) return null;

    const blocks = await fetchBlocks(card.id);
    const hydratedCard = mapPageToCard(page, blocks);
    const validation = validatePublishedCard(hydratedCard);
    if (!validation.ok) return null;

    return {
      ...validation.value,
      contentBlocks: blocks,
    };
  },

  async validatePublishedPosts(): Promise<BlogValidationReport> {
    const { posts, excluded } = await listPublishedInternal(true);
    return createValidationReport(posts, excluded);
  },
  __test_mapPageToCard: mapPageToCard,
};
