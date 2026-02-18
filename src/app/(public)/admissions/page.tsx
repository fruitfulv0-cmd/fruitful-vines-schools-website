import Link from "next/link";
import ContactForm from "@/components/marketing/ContactForm";
import AdmissionsSteps from "@/components/marketing/AdmissionsSteps";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admissions & Contact",
  description:
    "Join Fruitful Vines Schools. Learn about our admissions process and get in touch with our team.",
};

export default function AdmissionsPage() {
  return (
    <>
      {/* Hero banner */}
      <div className="relative bg-navy dark:bg-gray-800 py-16 lg:py-24 overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <svg className="h-full w-full" preserveAspectRatio="none" viewBox="0 0 100 100">
            <path fill="#D4AF37" d="M0 100 C 20 0 50 0 100 100 Z" />
          </svg>
        </div>
        <div className="container mx-auto px-4 relative z-10 text-center">
          <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-4">
            Admissions &amp; Contact
          </h1>
          <p className="text-gray-300 max-w-2xl mx-auto text-lg">
            Join our community of excellence. We are excited to guide you
            through the process of becoming part of the Fruitful Vines family.
          </p>
        </div>
      </div>

      <main className="container mx-auto px-4 py-12 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
          {/* Left: Admissions process */}
          <div className="space-y-12">
            <AdmissionsSteps />

            {/* Required documents */}
            <div className="bg-blue-50 dark:bg-gray-800/50 p-6 rounded-xl border border-blue-100 dark:border-gray-700">
              <h4 className="font-bold text-navy dark:text-white mb-4 flex items-center gap-2">
                <span className="text-primary">📋</span> Required Documents
              </h4>
              <ul className="space-y-3">
                {[
                  "Completed Application Form",
                  "Copy of Birth Certificate",
                  "2 Recent Passport Photographs",
                  "Last Academic Report (if applicable)",
                ].map((doc) => (
                  <li key={doc} className="flex items-start text-sm text-gray-700 dark:text-gray-300">
                    <span className="text-green-500 mr-2">✓</span>
                    <span>{doc}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Download buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <a
                href="/files/application-form.pdf"
                className="flex-1 bg-navy dark:bg-gray-700 hover:bg-primary text-white px-6 py-4 rounded-xl flex items-center justify-center gap-3 transition-colors shadow-lg"
              >
                <span>⬇</span>
                <div className="text-left">
                  <div className="text-xs text-gray-300 uppercase font-semibold tracking-wider">Download</div>
                  <div className="font-bold">Application Form</div>
                </div>
              </a>
              <a
                href="/files/prospectus.pdf"
                className="flex-1 bg-white dark:bg-gray-800 border-2 border-navy dark:border-gray-600 hover:border-primary text-navy dark:text-white px-6 py-4 rounded-xl flex items-center justify-center gap-3 transition-all shadow-sm hover:shadow-md"
              >
                <span className="text-primary">📖</span>
                <div className="text-left">
                  <div className="text-xs text-gray-500 dark:text-gray-400 uppercase font-semibold tracking-wider">View Our</div>
                  <div className="font-bold">School Prospectus</div>
                </div>
              </a>
            </div>
          </div>

          {/* Right: Contact form */}
          <ContactForm />
        </div>
      </main>
    </>
  );
}
