import type { Metadata } from "next";
import { Mail, MessageCircle, Phone } from "lucide-react";
import AdmissionsSteps from "@/components/marketing/AdmissionsSteps";
import ApplicationFormCards from "@/components/marketing/ApplicationFormCards";
import { buildPageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = buildPageMetadata({
  title: "Admissions at Fruitful Vines Schools Ibadan",
  description:
    "Learn about admissions into Fruitful Vines Schools in Akobo, Ibadan, Oyo State.",
  path: "/admissions",
});

const WHATSAPP_NUMBER = "2347060449278";
const PHONE_DISPLAY = "+234 706 044 9278";
const PHONE_DIAL = "+2347060449278";
const EMAIL_PRIMARY = "fvcollege@gmail.com";

export default function AdmissionsPage() {
  return (
    <>
      <section className="relative overflow-hidden py-20 text-navy dark:text-white">
        <div className="absolute inset-0 -z-20 bg-gradient-to-br from-white via-gray-50 to-[#f4eefc] dark:from-navy dark:to-primary" />
        <div className="section-shell text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-secondary">
            Admissions
          </p>
          <h1 className="mt-2 font-display text-4xl font-extrabold md:text-5xl">
            Admissions
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm text-navy/80 dark:text-white/85 md:text-base">
            Start your admission process by making an inquiry, paying for the
            appropriate application form, downloading the form after successful
            payment, and submitting the completed form by email or WhatsApp.
          </p>
        </div>
      </section>

      <main className="section-shell space-y-12 py-14">
        <section className="rounded-3xl bg-white p-7 shadow-lg dark:bg-slate-900">
          <AdmissionsSteps />
        </section>

        <section>
          <div className="mb-6">
            <h2 className="font-display text-3xl font-bold text-navy dark:text-white">
              Pay for Your Application Form
            </h2>
            <div className="mt-2 h-1 w-20 rounded-full bg-secondary" />
            <p className="mt-3 max-w-2xl text-sm text-gray-600 dark:text-gray-300">
              Choose the form that matches the school your child is applying
              to. After successful payment, you will be able to download the
              correct blank form and submit it to the school by email or
              WhatsApp.
            </p>
          </div>
          <ApplicationFormCards />
        </section>

        <section className="rounded-3xl bg-navy p-8 text-white shadow-xl dark:bg-slate-800">
          <h2 className="font-display text-2xl font-bold">Need Help or Have Questions?</h2>
          <p className="mt-2 max-w-2xl text-sm text-white/80">
            Reach the admissions team by WhatsApp, phone, or email. If you were
            debited but cannot download your form, contact the school with your
            payment reference.
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-emerald-600"
            >
              <MessageCircle size={18} /> WhatsApp Us
            </a>
            <a
              href={`tel:${PHONE_DIAL}`}
              className="flex items-center justify-center gap-2 rounded-xl bg-secondary px-5 py-3 text-sm font-bold text-navy shadow-lg transition hover:bg-secondary/90"
            >
              <Phone size={18} /> {PHONE_DISPLAY}
            </a>
            <a
              href={`mailto:${EMAIL_PRIMARY}`}
              className="flex items-center justify-center gap-2 rounded-xl bg-white/10 px-5 py-3 text-sm font-bold text-white ring-1 ring-white/30 transition hover:bg-white/20"
            >
              <Mail size={18} /> Email Us
            </a>
          </div>

          <p className="mt-6 text-xs text-white/70">
            After completing the downloaded form, send it back via WhatsApp or
            email so the school can process your application.
          </p>
        </section>
      </main>
    </>
  );
}
