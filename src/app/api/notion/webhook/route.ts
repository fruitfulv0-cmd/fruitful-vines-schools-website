import { createHmac, timingSafeEqual } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { BLOG_REVALIDATE_TAG } from "@/blog/domain/constants";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function verifyNotionSignature(rawBody: string, signature: string | null): boolean {
  const token = process.env.NOTION_WEBHOOK_VERIFICATION_TOKEN;
  if (!token || !signature) return false;

  const calculated = `sha256=${createHmac("sha256", token).update(rawBody).digest("hex")}`;
  const calculatedBuffer = Buffer.from(calculated);
  const signatureBuffer = Buffer.from(signature);

  if (calculatedBuffer.length !== signatureBuffer.length) return false;
  return timingSafeEqual(calculatedBuffer, signatureBuffer);
}

function revalidateBlogSurfaces() {
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath("/blog/[slug]", "page");
  revalidateTag(BLOG_REVALIDATE_TAG, "max");
}

export async function POST(request: NextRequest) {
  const rawBody = await request.text();

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  if (
    payload &&
    typeof payload === "object" &&
    "verification_token" in payload &&
    typeof payload.verification_token === "string"
  ) {
    return NextResponse.json({
      received: true,
      message: "Store this verification_token in NOTION_WEBHOOK_VERIFICATION_TOKEN, then verify the subscription in Notion.",
    });
  }

  if (!verifyNotionSignature(rawBody, request.headers.get("x-notion-signature"))) {
    return NextResponse.json({ error: "Invalid Notion signature" }, { status: 401 });
  }

  revalidateBlogSurfaces();

  return NextResponse.json({
    received: true,
    revalidated: true,
    paths: ["/", "/blog", "/blog/[slug]"],
    tags: [BLOG_REVALIDATE_TAG],
  });
}
