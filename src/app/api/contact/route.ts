import { NextRequest, NextResponse } from "next/server";
import { contactSchema } from "@/lib/validation/schemas";
import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/portal/messaging";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = contactSchema.parse(body);

    await prisma.auditLog.create({
      data: {
        action: "CONTACT_FORM_SUBMIT",
        metadataJson: {
          ...data,
          ipAddress: req.headers.get("x-forwarded-for") ?? "unknown",
        },
      },
    });

    const inbox = process.env.CONTACT_INBOX_EMAIL;
    if (inbox) {
      await sendEmail({
        to: inbox,
        subject: `Website enquiry: ${data.name}`,
        text: `Name: ${data.name}\nEmail: ${data.email}\nPhone: ${data.phone ?? "-"}\nProgram: ${data.program ?? "-"}\n\n${data.message}`,
      });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[contact]", err);
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
