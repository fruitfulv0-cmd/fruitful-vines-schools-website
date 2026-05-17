import { NextRequest, NextResponse } from "next/server";
import { verifyTransaction } from "@/lib/payments/paystack";
import { APPLICATION_PRODUCTS, isProductType } from "@/lib/payments/products";
import { upsertPayment } from "@/lib/payments/paymentStore";
import { getFormPdfStream } from "@/lib/r2/formsClient";

export const runtime = "nodejs";

function parseMetadata(
  meta: Record<string, unknown> | string | null | undefined,
): Record<string, unknown> {
  if (!meta) return {};
  if (typeof meta === "string") {
    try { return JSON.parse(meta) as Record<string, unknown>; } catch { return {}; }
  }
  return meta;
}

export async function GET(req: NextRequest) {
  const reference = req.nextUrl.searchParams.get("reference");
  const requestedProductType = req.nextUrl.searchParams.get("productType");

  if (!reference) {
    return NextResponse.json({ error: "Missing reference" }, { status: 400 });
  }

  // Re-verify with Paystack — never trust client-supplied state alone.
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
    return NextResponse.json({ error: "Payment metadata is invalid" }, { status: 400 });
  }

  const product = APPLICATION_PRODUCTS[productType];

  if (data.amount !== product.amountKobo || data.currency !== product.currency) {
    upsertPayment(reference, { productType, amountKobo: product.amountKobo, status: "suspicious" });
    return NextResponse.json(
      { error: "Amount/currency mismatch — contact the school" },
      { status: 409 },
    );
  }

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

  // Stream the PDF from private R2 storage.
  let pdfStream: ReadableStream<Uint8Array>;
  try {
    pdfStream = await getFormPdfStream(product.r2Key);
  } catch (err) {
    console.error("[admissions/download] R2 fetch failed", err);
    return NextResponse.json(
      { error: "Form file could not be retrieved. Contact the school." },
      { status: 503 },
    );
  }

  return new NextResponse(pdfStream, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${product.downloadFilename}"`,
      "Cache-Control": "no-store",
    },
  });
}
