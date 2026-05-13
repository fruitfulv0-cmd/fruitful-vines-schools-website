import { NextRequest, NextResponse } from "next/server";
import { blogService } from "@/blog/service/blogService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function hasValidSecret(request: NextRequest): boolean {
  const expected = process.env.BLOG_REVALIDATE_SECRET;
  if (!expected) return false;

  const provided =
    request.nextUrl.searchParams.get("secret") ||
    request.headers.get("x-blog-revalidate-secret");

  return provided === expected;
}

export async function GET(request: NextRequest) {
  if (!hasValidSecret(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const report = await blogService.validatePublishedPosts();
    return NextResponse.json(report);
  } catch (error) {
    console.error("[notion/validate]", error);
    return NextResponse.json({ error: "Failed to validate Notion blog posts" }, { status: 500 });
  }
}
