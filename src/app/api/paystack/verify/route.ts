import { NextRequest, NextResponse } from "next/server";
import { verifyTransaction } from "@/lib/payments/paystack";
import { APPLICATION_PRODUCTS, isProductType } from "@/lib/payments/products";
import { getPayment, upsertPayment } from "@/lib/payments/paymentStore";
import { sendPaymentReceipt } from "@/lib/email/zoho";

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
  if (!reference) {
    return NextResponse.json(
      { status: "error", error: "Missing reference" },
      { status: 400 },
    );
  }

  let verify;
  try {
    verify = await verifyTransaction(reference);
  } catch (err) {
    console.error("[paystack/verify] network error", err);
    return NextResponse.json(
      { status: "pending", message: "Could not reach Paystack. Try again." },
      { status: 200 },
    );
  }

  if (!verify.status || !verify.data) {
    return NextResponse.json(
      { status: "failed", message: verify.message || "Reference not found" },
      { status: 200 },
    );
  }

  const data = verify.data;
  const meta = parseMetadata(data.metadata);
  const productType = meta.productType as string | undefined;

  if (!productType || !isProductType(productType)) {
    upsertPayment(reference, { status: "suspicious" });
    return NextResponse.json({
      status: "suspicious",
      message: "Payment metadata is missing or invalid.",
      reference,
    });
  }

  const product = APPLICATION_PRODUCTS[productType];

  if (data.status !== "success") {
    upsertPayment(reference, {
      productType,
      amountKobo: product.amountKobo,
      status: data.status === "abandoned" ? "abandoned" : "failed",
    });
    return NextResponse.json({
      status: data.status === "abandoned" ? "abandoned" : "failed",
      message: "Payment was not successful.",
      reference,
    });
  }

  if (data.amount !== product.amountKobo || data.currency !== product.currency) {
    console.warn("[paystack/verify] amount/currency mismatch", {
      reference,
      expected: product.amountKobo,
      got: data.amount,
      currency: data.currency,
    });
    upsertPayment(reference, {
      productType,
      amountKobo: product.amountKobo,
      status: "suspicious",
    });
    return NextResponse.json({
      status: "suspicious",
      message: "Payment amount could not be verified. Contact the school.",
      reference,
    });
  }

  const existing = getPayment(reference);
  if (existing && existing.productType !== productType) {
    upsertPayment(reference, { status: "suspicious" });
    return NextResponse.json({
      status: "suspicious",
      message: "Reference does not match the selected form.",
      reference,
    });
  }

  const paidAt = data.paid_at ?? new Date().toISOString();
  const payerEmail = (meta.payerEmail as string | undefined) || data.customer.email;
  const payerName = (meta.payerName as string | undefined) || existing?.payerName || "Applicant";
  const payerPhone = (meta.payerPhone as string | undefined) || existing?.payerPhone || "";

  upsertPayment(reference, {
    productType,
    amountKobo: product.amountKobo,
    payerEmail,
    payerName,
    payerPhone,
    status: "success",
    paystackTransactionId: data.id,
    paidAt,
  });

  // Send receipt emails once — fire-and-forget so it doesn't delay the response.
  if (!existing?.receiptSent) {
    upsertPayment(reference, { receiptSent: true });
    sendPaymentReceipt({
      reference,
      productLabel: product.label,
      amountNaira: product.amountNaira,
      payerName,
      payerEmail,
      payerPhone,
      paidAt,
    }).catch((err) => console.error("[paystack/verify] receipt email failed", err));
  }

  return NextResponse.json({
    status: "success",
    reference,
    productType,
    productLabel: product.label,
    amountNaira: product.amountNaira,
    downloadUrl: `/api/admissions/download?reference=${encodeURIComponent(reference)}&productType=${productType}`,
  });
}
