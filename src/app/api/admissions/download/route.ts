import { NextRequest, NextResponse } from "next/server";
import { verifyTransaction } from "@/lib/payments/paystack";
import { APPLICATION_PRODUCTS, isProductType } from "@/lib/payments/products";
import { upsertPayment } from "@/lib/payments/paymentStore";

export const runtime = "nodejs";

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

export async function GET(req: NextRequest) {
  const reference = req.nextUrl.searchParams.get("reference");
  const requestedProductType = req.nextUrl.searchParams.get("productType");

  if (!reference) {
    return NextResponse.json({ error: "Missing reference" }, { status: 400 });
  }

  // Always re-verify with Paystack at download time — DB state alone is not
  // authoritative without persistence, and verifying here also blocks anyone
  // who guesses a stale reference.
  const verify = await verifyTransaction(reference);
  if (!verify.status || !verify.data || verify.data.status !== "success") {
    return NextResponse.json(
      { error: "Payment not verified for this reference" },
      { status: 402 },
    );
  }

  const data = verify.data;
  const meta = parseMetadata(data.metadata);
  const productType = meta.productType as string | undefined;

  if (!productType || !isProductType(productType)) {
    return NextResponse.json(
      { error: "Payment metadata is invalid" },
      { status: 400 },
    );
  }

  const product = APPLICATION_PRODUCTS[productType];

  if (data.amount !== product.amountKobo || data.currency !== product.currency) {
    upsertPayment(reference, {
      productType,
      amountKobo: product.amountKobo,
      status: "suspicious",
    });
    return NextResponse.json(
      { error: "Amount/currency mismatch — contact the school" },
      { status: 409 },
    );
  }

  // Bind: reference's paid product must match the form the client asked for.
  if (requestedProductType && requestedProductType !== productType) {
    return NextResponse.json(
      { error: "This reference does not unlock that form" },
      { status: 403 },
    );
  }

  upsertPayment(reference, {
    productType,
    amountKobo: product.amountKobo,
    status: "success",
    paystackTransactionId: data.id,
    paidAt: data.paid_at ?? new Date().toISOString(),
  });

  // TODO: when persistence lands, increment downloadCount and serve the PDF
  // through a streamed/signed URL. For v1, redirect to the static form file.
  return NextResponse.redirect(new URL(product.formUrl, req.url), 302);
}
