import { NextResponse } from "next/server";
import { blogService } from "@/blog/service/blogService";

export const revalidate = 900; // 15 min ISR

export async function GET() {
  try {
    const posts = await blogService.listPublishedCards();
    return NextResponse.json({ posts });
  } catch (err) {
    console.error("[notion/posts]", err);
    return NextResponse.json({ error: "Failed to fetch posts" }, { status: 500 });
  }
}
