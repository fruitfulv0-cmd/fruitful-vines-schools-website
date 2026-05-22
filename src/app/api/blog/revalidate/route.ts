import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { BLOG_REVALIDATE_TAG } from "@/blog/domain/constants";

export const runtime = "nodejs";

function hasValidSecret(request: NextRequest): boolean {
  const expected = process.env.BLOG_REVALIDATE_SECRET;
  if (!expected) return false;

  const provided =
    request.nextUrl.searchParams.get("secret") ||
    request.headers.get("x-blog-revalidate-secret");

  return provided === expected;
}

export async function POST(request: NextRequest) {
  if (!hasValidSecret(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath("/blog/[slug]", "page");
  revalidateTag(BLOG_REVALIDATE_TAG, "max");

  return NextResponse.json({
    revalidated: true,
    paths: ["/", "/blog", "/blog/[slug]"],
    tags: [BLOG_REVALIDATE_TAG],
  });
}
