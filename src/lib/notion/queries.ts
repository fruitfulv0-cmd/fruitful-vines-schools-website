import type {
  PageObjectResponse,
  RichTextItemResponse,
} from "@notionhq/client/build/src/api-endpoints";
import { notion, BLOG_DATABASE_ID } from "./client";
import { prisma } from "@/lib/prisma";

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

type QueryParams = {
  filter?: Record<string, unknown>;
  sorts?: Record<string, unknown>[];
};

function isPageObjectResponse(value: unknown): value is PageObjectResponse {
  if (!value || typeof value !== "object") return false;
  if (!("object" in value) || (value as { object?: unknown }).object !== "page") return false;
  return "properties" in value;
}

async function queryBlogSource(params: QueryParams) {
  const client = notion as unknown as {
    databases?: { query: (args: Record<string, unknown>) => Promise<{ results: unknown[] }> };
    dataSources?: { query: (args: Record<string, unknown>) => Promise<{ results: unknown[] }> };
  };

  if (client.databases?.query) {
    return client.databases.query({
      database_id: BLOG_DATABASE_ID,
      ...params,
    });
  }

  if (client.dataSources?.query) {
    return client.dataSources.query({
      data_source_id: BLOG_DATABASE_ID,
      ...params,
    });
  }

  throw new Error("Notion client is missing both databases.query and dataSources.query");
}

// ── Helper: extract plain text from rich text array ──────────────────────────
function richText(items: RichTextItemResponse[]): string {
  return items.map((t) => t.plain_text).join("");
}

function isExpiredNotionFileUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    const expires = parsed.searchParams.get("X-Amz-Expires");
    const amzDate = parsed.searchParams.get("X-Amz-Date");
    if (!expires || !amzDate) return false;
    const year = Number(amzDate.slice(0, 4));
    const month = Number(amzDate.slice(4, 6)) - 1;
    const day = Number(amzDate.slice(6, 8));
    const hour = Number(amzDate.slice(9, 11));
    const minute = Number(amzDate.slice(11, 13));
    const second = Number(amzDate.slice(13, 15));
    const start = Date.UTC(year, month, day, hour, minute, second);
    const expiry = start + Number(expires) * 1000;
    return Date.now() >= expiry - 60_000;
  } catch {
    return false;
  }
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
  else if (page.cover?.type === "file") {
    coverUrl = isExpiredNotionFileUrl(page.cover.file.url) ? null : page.cover.file.url;
  }
  else if (p["Cover image"]?.type === "url") {
    coverUrl = (p["Cover image"] as unknown as { url: string | null }).url;
  }

  return { id: page.id, slug, title, excerpt, coverUrl, tags, author, publishedAt };
}

// ── Fetch published posts ─────────────────────────────────────────────────────
export async function getPublishedPosts(): Promise<BlogPost[]> {
  const response = await queryBlogSource({
    filter: {
      property: "Status",
      status: { equals: "Published" },
    },
    sorts: [{ property: "Published date", direction: "descending" }],
  });

  return response.results
    .filter(isPageObjectResponse)
    .map(mapPost);
}

export async function listBlogCards(): Promise<BlogPost[]> {
  try {
    const cached = await prisma.blogPostCache.findMany({
      where: { publishedAt: { not: null } },
      orderBy: { publishedAt: "desc" },
    });

    if (cached.length > 0) {
      return cached.map((post) => ({
        id: post.notionPageId,
        slug: post.slug,
        title: post.title,
        excerpt: post.excerpt ?? "",
        coverUrl: post.coverUrl && isExpiredNotionFileUrl(post.coverUrl) ? null : post.coverUrl,
        tags: post.tags,
        author: post.author ?? "Fruitful Vines",
        publishedAt: post.publishedAt?.toISOString() ?? null,
      }));
    }
  } catch (error) {
    // Keep blog alive if cache table is missing or DB is unavailable.
    console.warn("[notion] cache read failed, falling back to Notion API", error);
  }

  const posts = await getPublishedPosts();
  if (posts.length === 0) {
    return [];
  }

  try {
    await prisma.$transaction(
      posts.map((post) =>
        prisma.blogPostCache.upsert({
          where: { notionPageId: post.id },
          update: {
            slug: post.slug,
            title: post.title,
            excerpt: post.excerpt,
            coverUrl: post.coverUrl,
            tags: post.tags,
            author: post.author,
            publishedAt: post.publishedAt ? new Date(post.publishedAt) : null,
            lastSyncedAt: new Date(),
          },
          create: {
            notionPageId: post.id,
            slug: post.slug,
            title: post.title,
            excerpt: post.excerpt,
            coverUrl: post.coverUrl,
            tags: post.tags,
            author: post.author,
            publishedAt: post.publishedAt ? new Date(post.publishedAt) : null,
          },
        })
      )
    );
  } catch (error) {
    console.warn("[notion] cache write skipped", error);
  }

  return posts;
}

// ── Fetch single post by slug ─────────────────────────────────────────────────
export async function getPostBySlug(slug: string): Promise<PageObjectResponse | null> {
  const response = await queryBlogSource({
    filter: {
      and: [
        { property: "Slug", rich_text: { equals: slug } },
        { property: "Status", status: { equals: "Published" } },
      ],
    },
  });

  const page = response.results[0];
  if (!isPageObjectResponse(page)) return null;
  return page;
}

// ── Fetch page blocks (for rendering) ────────────────────────────────────────
export async function getPageBlocks(pageId: string) {
  const response = await notion.blocks.children.list({ block_id: pageId });
  return response.results;
}
