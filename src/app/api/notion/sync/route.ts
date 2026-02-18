import { NextRequest, NextResponse } from "next/server";
import { getPublishedPosts } from "@/lib/notion/queries";
import { query } from "@/lib/db/pool";

// Call this from a cron job or CI pipeline to warm the cache
// Secured by a CRON_SECRET env var
export async function POST(req: NextRequest) {
  const secret = req.headers.get("x-cron-secret");
  if (secret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const posts = await getPublishedPosts();
    let synced = 0;

    for (const post of posts) {
      await query(
        `INSERT INTO blog_cache
           (notion_page_id, slug, title, excerpt, cover_url, tags, author, published_at, last_synced_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,NOW())
         ON CONFLICT (notion_page_id) DO UPDATE SET
           slug = EXCLUDED.slug,
           title = EXCLUDED.title,
           excerpt = EXCLUDED.excerpt,
           cover_url = EXCLUDED.cover_url,
           tags = EXCLUDED.tags,
           author = EXCLUDED.author,
           published_at = EXCLUDED.published_at,
           last_synced_at = NOW()`,
        [
          post.id,
          post.slug,
          post.title,
          post.excerpt,
          post.coverUrl,
          post.tags,
          post.author,
          post.publishedAt,
        ]
      );
      synced++;
    }

    return NextResponse.json({ synced });
  } catch (err) {
    console.error("[notion/sync]", err);
    return NextResponse.json({ error: "Sync failed" }, { status: 500 });
  }
}
