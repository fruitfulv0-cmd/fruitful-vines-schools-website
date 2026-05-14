import type { Metadata } from "next";
import { Suspense } from "react";
import PaymentCallback from "@/components/marketing/PaymentCallback";

export const metadata: Metadata = {
  title: "Payment Verification",
  description: "Verifying your application form payment.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function PaymentCallbackPage() {
  return (
    <main className="section-shell py-16">
      <Suspense
        fallback={
          <div className="mx-auto max-w-xl rounded-2xl bg-white p-8 text-center shadow-lg dark:bg-slate-900">
            <p className="text-sm text-gray-600 dark:text-gray-300">Loading…</p>
          </div>
        }
      >
        <PaymentCallback />
      </Suspense>
    </main>
  );
}
