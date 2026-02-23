import { NextRequest, NextResponse } from "next/server";
import { contactSchema } from "@/lib/validation/schemas";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    contactSchema.parse(body);
    return NextResponse.json({ ok: true, message: "Message received." });
  } catch (err) {
    console.error("[contact]", err);
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
