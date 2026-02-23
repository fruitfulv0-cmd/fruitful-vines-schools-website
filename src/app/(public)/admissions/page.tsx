import type { Metadata } from "next";
import AdmissionsSteps from "@/components/marketing/AdmissionsSteps";
import ContactForm from "@/components/marketing/ContactForm";

export const metadata: Metadata = {
  title: "Admissions & Contact",
  description:
    "Apply to Fruitful Vines Schools and connect with the admissions team.",
};

const DOCS = [
  "Completed application form",
  "Birth certificate copy",
  "Two recent passport photographs",
  "Previous academic report (if applicable)",
];

export default function AdmissionsPage() {
  return (
    <>
      <section className="relative overflow-hidden py-20 text-navy dark:text-white">
        <div className="absolute inset-0 -z-20 bg-gradient-to-br from-white via-gray-50 to-[#f4eefc] dark:from-navy dark:to-primary" />
        <div className="section-shell text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-secondary">Admissions</p>
          <h1 className="mt-2 font-display text-4xl font-extrabold md:text-5xl">Join Fruitful Vines Schools</h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm text-navy/80 dark:text-white/85 md:text-base">
            We keep our admissions process simple, transparent, and parent-friendly.
          </p>
        </div>
      </section>

      <main className="section-shell py-14">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="space-y-8">
            <div className="rounded-3xl bg-white p-7 shadow-lg dark:bg-slate-900">
              <AdmissionsSteps />
            </div>

            <div className="rounded-3xl bg-white p-7 shadow-lg dark:bg-slate-900">
              <h3 className="font-display text-2xl font-bold text-navy dark:text-white">Required Documents</h3>
              <ul className="mt-4 space-y-2">
                {DOCS.map((doc) => (
                  <li key={doc} className="text-sm text-muted-light dark:text-gray-300">
                    <span className="mr-2 text-secondary">●</span>
                    {doc}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-3xl bg-navy p-8 text-white shadow-xl dark:bg-slate-800">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="font-display text-2xl font-bold">Ready to Join?</h3>
                  <p className="mt-1 text-sm text-white/70">
                    Download our application form to begin the process.
                  </p>
                </div>
                <a
                  href="#"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-secondary px-6 py-3.5 text-sm font-bold text-navy transition hover:bg-secondary/90 shadow-lg"
                >
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  Download Application Form
                </a>
              </div>
            </div>
          </div>

          <ContactForm />
        </div>
      </main>
    </>
  );
}
