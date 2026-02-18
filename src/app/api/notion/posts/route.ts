import { NextResponse } from "next/server";
import { getPublishedPosts } from "@/lib/notion/queries";
import { query } from "@/lib/db/pool";

export const revalidate = 900; // 15 min ISR

export async function GET() {
  try {
    // Try cache first
    const cached = await query<{
      notion_page_id: string;
      slug: string;
      title: string;
      excerpt: string;
      cover_url: string;
      tags: string[];
      author: string;
      published_at: string;
    }>(
      `SELECT * FROM blog_cache
       WHERE published_at IS NOT NULL
       ORDER BY published_at DESC`
    );

    if (cached.length > 0) {
      return NextResponse.json({ posts: cached, source: "cache" });
    }

    // Fall back to Notion
    const posts = await getPublishedPosts();
    return NextResponse.json({ posts, source: "notion" });
  } catch (err) {
    console.error("[notion/posts]", err);
    return NextResponse.json({ error: "Failed to fetch posts" }, { status: 500 });
  }
}
