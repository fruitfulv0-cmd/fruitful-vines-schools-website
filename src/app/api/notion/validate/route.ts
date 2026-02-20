import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/config";
import { validateNotionBlogProperties } from "@/lib/notion/validate";

export async function GET() {
  const session = await auth();
  if (!session?.user?.role || !["admin", "super_admin"].includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await validateNotionBlogProperties();
    return NextResponse.json(result, { status: result.ok ? 200 : 400 });
  } catch (error) {
    console.error("[notion/validate]", error);
    return NextResponse.json({ ok: false, error: "Validation failed" }, { status: 500 });
  }
}
