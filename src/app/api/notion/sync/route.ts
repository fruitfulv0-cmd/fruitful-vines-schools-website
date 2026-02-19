import { NextRequest, NextResponse } from "next/server";
import { getPublishedPosts } from "@/lib/notion/queries";
import { prisma } from "@/lib/prisma";

// Call this from a cron job or CI pipeline to warm the cache
// Secured by a CRON_SECRET env var
export async function POST(req: NextRequest) {
  const secret = req.headers.get("x-cron-secret");
  if (secret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const posts = await getPublishedPosts();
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

    return NextResponse.json({ synced: posts.length });
  } catch (err) {
    console.error("[notion/sync]", err);
    return NextResponse.json({ error: "Sync failed" }, { status: 500 });
  }
}
