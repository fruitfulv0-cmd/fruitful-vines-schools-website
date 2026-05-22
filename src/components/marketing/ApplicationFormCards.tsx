"use client";

import { useState } from "react";
import { Loader2, ShieldCheck } from "lucide-react";

type ProductType = "primary_dorm" | "secondary";

interface ProductCard {
  productType: ProductType;
  title: string;
  priceNaira: number;
  cta: string;
  blurb: string;
}

const CARDS: ProductCard[] = [
  {
    productType: "primary_dorm",
    title: "Primary School / Dorm Application Form",
    priceNaira: 10_000,
    cta: "Pay & Download Primary Form",
    blurb: "For pupils joining the primary school or boarding house.",
  },
  {
    productType: "secondary",
    title: "Secondary School Application Form",
    priceNaira: 15_000,
    cta: "Pay & Download Secondary Form",
    blurb: "For students joining JSS or SSS at Fruitful Vines College.",
  },
];

function formatNaira(n: number) {
  return `₦${n.toLocaleString("en-NG")}`;
}

export default function ApplicationFormCards() {
  const [selected, setSelected] = useState<ProductCard | null>(null);
  const [form, setForm] = useState({ payerName: "", payerEmail: "", payerPhone: "" });
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function startPayment(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setStatus("loading");
    setError(null);
    try {
      const res = await fetch("/api/paystack/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productType: selected.productType,
          ...form,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.authorizationUrl) {
        throw new Error(data.error || "Could not start payment");
      }
      window.location.href = data.authorizationUrl;
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Could not start payment");
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        {CARDS.map((card) => (
          <div
            key={card.productType}
            className="flex flex-col rounded-2xl border border-gray-200 bg-white p-6 shadow-md dark:border-gray-700 dark:bg-slate-900"
          >
            <h3 className="font-display text-xl font-bold text-navy dark:text-white">
              {card.title}
            </h3>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">{card.blurb}</p>
            <p className="mt-4 text-3xl font-extrabold text-primary dark:text-secondary">
              {formatNaira(card.priceNaira)}
            </p>
            <button
              type="button"
              onClick={() => {
                setSelected(card);
                setStatus("idle");
                setError(null);
              }}
              className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-secondary px-5 py-3 text-sm font-bold text-navy shadow-lg transition hover:bg-secondary/90"
            >
              {card.cta}
            </button>
          </div>
        ))}
      </div>

      <p className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
        <ShieldCheck size={14} className="text-primary" />
        Payment is processed securely by Paystack. The form unlocks only after we verify your payment.
      </p>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900">
            <div className="mb-4 flex items-start justify-between">
              <div>
                <h4 className="font-display text-lg font-bold text-navy dark:text-white">
                  {selected.title}
                </h4>
                <p className="text-sm text-gray-500 dark:text-secondary">
                  {formatNaira(selected.priceNaira)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-300"
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <form onSubmit={startPayment} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Parent / Guardian Name
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={form.payerName}
                  onChange={(e) => setForm({ ...form, payerName: e.target.value })}
                  className="w-full rounded-lg border-gray-300 bg-gray-50 text-gray-900 focus:border-primary focus:ring-primary dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={form.payerEmail}
                  onChange={(e) => setForm({ ...form, payerEmail: e.target.value })}
                  className="w-full rounded-lg border-gray-300 bg-gray-50 text-gray-900 focus:border-primary focus:ring-primary dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Phone / WhatsApp Number
                </label>
                <input
                  type="tel"
                  required
                  value={form.payerPhone}
                  onChange={(e) => setForm({ ...form, payerPhone: e.target.value })}
                  placeholder="+234..."
                  className="w-full rounded-lg border-gray-300 bg-gray-50 text-gray-900 focus:border-primary focus:ring-primary dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                />
              </div>

              {error && (
                <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
              )}

              <button
                type="submit"
                disabled={status === "loading"}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-primary-light disabled:opacity-60"
              >
                {status === "loading" ? (
                  <>
                    <Loader2 size={16} className="animate-spin" /> Redirecting…
                  </>
                ) : (
                  <>Continue to Pay {formatNaira(selected.priceNaira)}</>
                )}
              </button>
              <p className="text-center text-xs text-gray-500 dark:text-gray-400">
                We only use these details to confirm your payment.
              </p>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
