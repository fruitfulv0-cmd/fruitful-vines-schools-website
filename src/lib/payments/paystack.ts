import { createHmac, timingSafeEqual, randomBytes } from "node:crypto";

const PAYSTACK_API = "https://api.paystack.co";

export function paystackSecretKey(): string {
  const mode = (process.env.PAYSTACK_MODE || "test").toLowerCase();
  const explicit = process.env.PAYSTACK_SECRET_KEY;
  if (explicit) return explicit;
  const key =
    mode === "live"
      ? process.env.PAYSTACK_LIVE_SECRET_KEY
      : process.env.PAYSTACK_TEST_SECRET_KEY;
  if (!key) {
    throw new Error("Paystack secret key is not configured");
  }
  return key;
}

export function generateReference(): string {
  const d = new Date();
  const ymd =
    d.getUTCFullYear().toString() +
    String(d.getUTCMonth() + 1).padStart(2, "0") +
    String(d.getUTCDate()).padStart(2, "0");
  const rand = randomBytes(5).toString("hex").toUpperCase();
  return `FVS-APP-${ymd}-${rand}`;
}

export interface PaystackInitResponse {
  status: boolean;
  message: string;
  data?: {
    authorization_url: string;
    access_code: string;
    reference: string;
  };
}

export async function initializeTransaction(params: {
  email: string;
  amountKobo: number;
  reference: string;
  callbackUrl: string;
  metadata: Record<string, unknown>;
  currency?: string;
}): Promise<PaystackInitResponse> {
  const res = await fetch(`${PAYSTACK_API}/transaction/initialize`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${paystackSecretKey()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: params.email,
      amount: params.amountKobo,
      reference: params.reference,
      callback_url: params.callbackUrl,
      currency: params.currency || "NGN",
      metadata: params.metadata,
    }),
  });
  return (await res.json()) as PaystackInitResponse;
}

export interface PaystackVerifyResponse {
  status: boolean;
  message: string;
  data?: {
    id: number;
    status: string;
    reference: string;
    amount: number;
    currency: string;
    paid_at: string | null;
    metadata: Record<string, unknown> | string | null;
    customer: { email: string };
  };
}

export async function verifyTransaction(
  reference: string,
): Promise<PaystackVerifyResponse> {
  const res = await fetch(
    `${PAYSTACK_API}/transaction/verify/${encodeURIComponent(reference)}`,
    {
      headers: { Authorization: `Bearer ${paystackSecretKey()}` },
      cache: "no-store",
    },
  );
  return (await res.json()) as PaystackVerifyResponse;
}

export function verifyWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
): boolean {
  if (!signatureHeader) return false;
  const expected = createHmac("sha512", paystackSecretKey())
    .update(rawBody)
    .digest("hex");
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(signatureHeader, "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
