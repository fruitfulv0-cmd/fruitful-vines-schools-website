import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getProduct, isProductType } from "@/lib/payments/products";
import {
  generateReference,
  initializeTransaction,
} from "@/lib/payments/paystack";
import { upsertPayment } from "@/lib/payments/paymentStore";
import { hasValidMx } from "@/lib/validation/emailMx";


export const runtime = "nodejs";

const initSchema = z.object({
  productType: z.string(),
  payerName: z.string().min(2).max(120),
  payerEmail: z.string().email(),
  payerPhone: z.string().min(6).max(40),
});

function siteUrl(req: NextRequest): string {
  const explicit =
    process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_APP_URL;
  if (explicit) return explicit.replace(/\/$/, "");
  return new URL(req.url).origin;
}

export async function POST(req: NextRequest) {
  let parsed;
  try {
    const body = await req.json();
    parsed = initSchema.parse(body);
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload" },
      { status: 400 },
    );
  }

  // Backend MX record validation for payerEmail
  const mxOk = await hasValidMx(parsed.payerEmail);
  if (!mxOk) {
    return NextResponse.json(
      { error: "The email domain cannot receive mail. Please use a valid email address." },
      { status: 400 },
    );
  }

  if (!isProductType(parsed.productType)) {
    return NextResponse.json(
      { error: "Unknown application form" },
      { status: 400 },
    );
  }

  const product = getProduct(parsed.productType);
  const reference = generateReference();
  const callbackUrl = `${siteUrl(req)}/admissions/payment/callback`;

  upsertPayment(reference, {
    productType: product.productType,
    amountKobo: product.amountKobo,
    payerName: parsed.payerName,
    payerEmail: parsed.payerEmail,
    payerPhone: parsed.payerPhone,
    status: "pending",
  });

  try {
    const init = await initializeTransaction({
      email: parsed.payerEmail,
      amountKobo: product.amountKobo,
      reference,
      callbackUrl,
      metadata: {
        productType: product.productType,
        productLabel: product.label,
        payerName: parsed.payerName,
        payerPhone: parsed.payerPhone,
      },
    });

    if (!init.status || !init.data?.authorization_url) {
      console.error("[paystack/initialize] Paystack rejected init", init);
      return NextResponse.json(
        { error: init.message || "Could not initialize payment" },
        { status: 502 },
      );
    }

    return NextResponse.json({
      authorizationUrl: init.data.authorization_url,
      reference: init.data.reference,
    });
  } catch (err) {
    console.error("[paystack/initialize]", err);
    return NextResponse.json(
      { error: "Payment initialization failed" },
      { status: 502 },
    );
  }
}
