import { NextRequest, NextResponse } from "next/server";
import { contactSchema } from "@/lib/validation/schemas";
import { query } from "@/lib/db/pool";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = contactSchema.parse(body);

    // Store in DB (optional audit trail)
    await query(
      `INSERT INTO audit_logs (action, entity_type, meta, ip_address)
       VALUES ('contact_form', 'contact', $1, $2)`,
      [JSON.stringify(data), req.headers.get("x-forwarded-for") ?? "unknown"]
    );

    // TODO: send email via SMTP if configured
    // await sendContactEmail(data);

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[contact]", err);
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
