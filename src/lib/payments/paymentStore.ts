import type { ProductType } from "./products";

// TODO: replace with a real persistence layer (Postgres/Prisma/etc).
// This in-memory map is a v1 placeholder so the webhook handler can be
// idempotent within a single Node process. It is lost on redeploy/restart.
// Because every verify call hits Paystack directly, downloads still work
// across restarts — this map only deduplicates webhook side-effects.

export type PaymentStatus =
  | "pending"
  | "success"
  | "failed"
  | "abandoned"
  | "verification_failed"
  | "suspicious";

export interface PaymentRecord {
  reference: string;
  productType: ProductType;
  amountKobo: number;
  payerName?: string;
  payerEmail?: string;
  payerPhone?: string;
  status: PaymentStatus;
  paystackTransactionId?: number;
  paidAt?: string;
  receiptSent?: boolean;
  createdAt: string;
  updatedAt: string;
}

const store = new Map<string, PaymentRecord>();

export function upsertPayment(
  reference: string,
  patch: Partial<PaymentRecord> & { productType?: ProductType; amountKobo?: number },
): PaymentRecord {
  const now = new Date().toISOString();
  const existing = store.get(reference);
  const merged: PaymentRecord = {
    reference,
    productType: patch.productType ?? existing?.productType ?? "primary_dorm",
    amountKobo: patch.amountKobo ?? existing?.amountKobo ?? 0,
    payerName: patch.payerName ?? existing?.payerName,
    payerEmail: patch.payerEmail ?? existing?.payerEmail,
    payerPhone: patch.payerPhone ?? existing?.payerPhone,
    status: patch.status ?? existing?.status ?? "pending",
    paystackTransactionId:
      patch.paystackTransactionId ?? existing?.paystackTransactionId,
    paidAt: patch.paidAt ?? existing?.paidAt,
    receiptSent: patch.receiptSent ?? existing?.receiptSent ?? false,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };
  store.set(reference, merged);
  return merged;
}

export function getPayment(reference: string): PaymentRecord | undefined {
  return store.get(reference);
}
