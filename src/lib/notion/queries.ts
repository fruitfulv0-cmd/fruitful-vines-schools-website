import type {
  PageObjectResponse,
  RichTextItemResponse,
} from "@notionhq/client/build/src/api-endpoints";
import { notion, BLOG_DATABASE_ID } from "./client";

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  coverUrl: string | null;
  tags: string[];
  author: string;
  publishedAt: string | null;
  readTime?: string;
}

// ── Helper: extract plain text from rich text array ──────────────────────────
function richText(items: RichTextItemResponse[]): string {
  return items.map((t) => t.plain_text).join("");
}

// ── Map a Notion page → BlogPost ─────────────────────────────────────────────
export function mapPost(page: PageObjectResponse): BlogPost {
  const p = page.properties as Record<string, { type: string } & Record<string, unknown>>;

  const title =
    p["Title"]?.type === "title"
      ? richText((p["Title"] as unknown as { title: RichTextItemResponse[] }).title)
      : "Untitled";

  const slug =
    p["Slug"]?.type === "rich_text"
      ? richText((p["Slug"] as unknown as { rich_text: RichTextItemResponse[] }).rich_text)
      : page.id;

  const excerpt =
    p["Excerpt"]?.type === "rich_text"
      ? richText((p["Excerpt"] as unknown as { rich_text: RichTextItemResponse[] }).rich_text)
      : "";

  const tags =
    p["Tags"]?.type === "multi_select"
      ? (p["Tags"] as unknown as { multi_select: { name: string }[] }).multi_select.map(
        (t) => t.name
      )
      : [];

  const author =
    p["Author"]?.type === "rich_text"
      ? richText((p["Author"] as unknown as { rich_text: RichTextItemResponse[] }).rich_text)
      : "Fruitful Vines";

  const publishedAt =
    p["Published date"]?.type === "date"
      ? ((p["Published date"] as unknown as { date: { start: string } | null }).date?.start ?? null)
      : null;

  // Cover image: prefer Notion page cover, else a "Cover image URL" property
  let coverUrl: string | null = null;
  if (page.cover?.type === "external") coverUrl = page.cover.external.url;
  else if (page.cover?.type === "file") coverUrl = page.cover.file.url;
  else if (p["Cover image"]?.type === "url") {
    coverUrl = (p["Cover image"] as unknown as { url: string | null }).url;
  }

  return { id: page.id, slug, title, excerpt, coverUrl, tags, author, publishedAt };
}

// ── Fetch published posts ─────────────────────────────────────────────────────
export async function getPublishedPosts(): Promise<BlogPost[]> {
  const response = await notion.dataSources.query({
    data_source_id: BLOG_DATABASE_ID,
    filter: {
      property: "Status",
      status: { equals: "Published" },
    },
    sorts: [{ property: "Published date", direction: "descending" }],
  });

  return response.results
    .filter((p): p is PageObjectResponse => p.object === "page" && "properties" in p)
    .map(mapPost);
}

// ── Fetch single post by slug ─────────────────────────────────────────────────
export async function getPostBySlug(slug: string): Promise<PageObjectResponse | null> {
  const response = await notion.dataSources.query({
    data_source_id: BLOG_DATABASE_ID,
    filter: {
      and: [
        { property: "Slug", rich_text: { equals: slug } },
        { property: "Status", status: { equals: "Published" } },
      ],
    },
  });

  const page = response.results[0];
  if (!page || page.object !== "page" || !("properties" in page)) return null;
  return page as PageObjectResponse;
}

// ── Fetch page blocks (for rendering) ────────────────────────────────────────
export async function getPageBlocks(pageId: string) {
  const response = await notion.blocks.children.list({ block_id: pageId });
  return response.results;
}
