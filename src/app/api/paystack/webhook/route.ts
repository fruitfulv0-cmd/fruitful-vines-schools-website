import { NextRequest, NextResponse } from "next/server";
import { verifyWebhookSignature } from "@/lib/payments/paystack";
import { APPLICATION_PRODUCTS, isProductType } from "@/lib/payments/products";
import { getPayment, upsertPayment } from "@/lib/payments/paymentStore";
import { sendPaymentReceipt } from "@/lib/email/zoho";

export const runtime = "nodejs";

interface ChargeSuccessData {
  id: number;
  reference: string;
  amount: number;
  currency: string;
  status: string;
  paid_at?: string | null;
  metadata?: Record<string, unknown> | string | null;
  customer?: { email?: string };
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
    return NextResponse.json({ received: true });
  }

  const data = payload.data;
  const meta = parseMetadata(data.metadata);
  const productType = meta.productType as string | undefined;

  if (!productType || !isProductType(productType)) {
    upsertPayment(data.reference, { status: "suspicious" });
    console.warn("[paystack/webhook] missing/invalid productType", { reference: data.reference });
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
  const paidAt = data.paid_at ?? new Date().toISOString();
  const payerEmail = (meta.payerEmail as string | undefined) || data.customer?.email || existing?.payerEmail || "";
  const payerName = (meta.payerName as string | undefined) || existing?.payerName || "Applicant";
  const payerPhone = (meta.payerPhone as string | undefined) || existing?.payerPhone || "";

  // Idempotent: skip if already processed
  if (existing?.status === "success") {
    // Still send receipt if the verify route somehow missed it
    if (!existing.receiptSent && payerEmail) {
      upsertPayment(data.reference, { receiptSent: true });
      sendPaymentReceipt({
        reference: data.reference,
        productLabel: product.label,
        amountNaira: product.amountNaira,
        payerName,
        payerEmail,
        payerPhone,
        paidAt,
      }).catch((err) => console.error("[paystack/webhook] receipt email failed", err));
    }
    return NextResponse.json({ received: true, idempotent: true });
  }

  upsertPayment(data.reference, {
    productType,
    amountKobo: product.amountKobo,
    payerEmail,
    payerName,
    payerPhone,
    status: "success",
    paystackTransactionId: data.id,
    paidAt,
    receiptSent: true,
  });

  if (payerEmail) {
    sendPaymentReceipt({
      reference: data.reference,
      productLabel: product.label,
      amountNaira: product.amountNaira,
      payerName,
      payerEmail,
      payerPhone,
      paidAt,
    }).catch((err) => console.error("[paystack/webhook] receipt email failed", err));
  }

  return NextResponse.json({ received: true });
}
