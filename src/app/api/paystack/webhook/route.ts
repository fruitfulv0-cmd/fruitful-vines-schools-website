import { NextRequest, NextResponse } from "next/server";
import { verifyWebhookSignature } from "@/lib/payments/paystack";
import { APPLICATION_PRODUCTS, isProductType } from "@/lib/payments/products";
import { getPayment, upsertPayment } from "@/lib/payments/paymentStore";

export const runtime = "nodejs";

interface ChargeSuccessData {
  id: number;
  reference: string;
  amount: number;
  currency: string;
  status: string;
  paid_at?: string | null;
  metadata?: Record<string, unknown> | string | null;
}

function parseMetadata(
  meta: Record<string, unknown> | string | null | undefined,
): Record<string, unknown> {
  if (!meta) return {};
  if (typeof meta === "string") {
    try {
      return JSON.parse(meta) as Record<string, unknown>;
    } catch {
      return {};
    }
  }
  return meta;
}

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-paystack-signature");

  if (!verifyWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  let payload: { event?: string; data?: ChargeSuccessData };
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (payload.event !== "charge.success" || !payload.data) {
    // Acknowledge other events so Paystack stops retrying.
    return NextResponse.json({ received: true });
  }

  const data = payload.data;
  const meta = parseMetadata(data.metadata);
  const productType = meta.productType as string | undefined;

  if (!productType || !isProductType(productType)) {
    upsertPayment(data.reference, { status: "suspicious" });
    console.warn("[paystack/webhook] missing/invalid productType", {
      reference: data.reference,
    });
    return NextResponse.json({ received: true });
  }

  const product = APPLICATION_PRODUCTS[productType];

  if (data.amount !== product.amountKobo || data.currency !== product.currency) {
    upsertPayment(data.reference, {
      productType,
      amountKobo: product.amountKobo,
      status: "suspicious",
    });
    console.warn("[paystack/webhook] amount/currency mismatch", {
      reference: data.reference,
      expected: product.amountKobo,
      got: data.amount,
    });
    return NextResponse.json({ received: true });
  }

  const existing = getPayment(data.reference);
  if (existing?.status === "success") {
    return NextResponse.json({ received: true, idempotent: true });
  }

  upsertPayment(data.reference, {
    productType,
    amountKobo: product.amountKobo,
    status: "success",
    paystackTransactionId: data.id,
    paidAt: data.paid_at ?? new Date().toISOString(),
  });

  return NextResponse.json({ received: true });
}
