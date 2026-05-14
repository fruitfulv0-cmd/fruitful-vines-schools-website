import type { Metadata } from "next";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { buildPageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact Fruitful Vines Schools Ibadan",
  description:
    "Contact Fruitful Vines Schools, officially Fruitful Vines Comprehensive College, at Elewuro, Off Ojurini-Olorunda Road, Akobo, Ibadan.",
  path: "/contact",
});

const PHONE_NUMBERS = [
  { display: "+234 706 044 9278", dial: "+2347060449278", whatsapp: "2347060449278" },
  { display: "Additional line: 0816 203 1717", dial: "+2348162031717", whatsapp: null },
];

const EMAILS = ["fvcollege@gmail.com", "Additional inbox: fvineschool@gmail.com"];

const ADDRESS = "Elewuro, Off Ojurini-Olorunda Road, Akobo, Ibadan, Oyo State, Nigeria";
const MAPS_EMBED =
  "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3956.270923588241!2d3.952675314775791!3d7.435246994632731!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1039ed458eb5b56f%3A0x6bba6617c0a91176!2sElewura%2C%20Ibadan%2C%20Nigeria!5e0!3m2!1sen!2sus!4v1710000000000!5m2!1sen!2sus";
const MAPS_DIRECTIONS =
  "https://maps.google.com/?q=Elewuro,+Off+Ojurini-Olorunda+Road,+Akobo,+Ibadan,+Oyo+State";

export default function ContactPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden py-20 text-navy dark:text-white">
        <div className="absolute inset-0 -z-20 bg-gradient-to-br from-white via-gray-50 to-[#f4eefc] dark:from-navy dark:to-primary" />
        <div className="section-shell text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-secondary">Contact</p>
          <h1 className="mt-2 font-display text-4xl font-extrabold md:text-5xl">Get in Touch</h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm text-navy/80 dark:text-white/85 md:text-base">
            Contact Fruitful Vines Schools, officially Fruitful Vines Comprehensive College,
            for admissions, fees, campus visits, and student support in Akobo, Ibadan.
          </p>
        </div>
      </section>

      <main className="section-shell space-y-10 py-14">

        {/* Contact cards */}
        <section className="grid gap-6 md:grid-cols-3">

          {/* WhatsApp */}
          <div className="flex flex-col rounded-2xl bg-white p-6 shadow-md dark:bg-slate-900">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/30">
              <MessageCircle size={20} className="text-emerald-600 dark:text-emerald-400" />
            </div>
            <h2 className="mt-4 font-display text-xl font-bold text-navy dark:text-white">WhatsApp</h2>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
              The fastest way to reach us. Send a message any time.
            </p>
            <div className="mt-4 flex flex-col gap-2">
              {PHONE_NUMBERS.filter((p) => p.whatsapp).map((p) => (
                <a
                  key={p.whatsapp!}
                  href={`https://wa.me/${p.whatsapp}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-600"
                >
                  <MessageCircle size={15} /> {p.display}
                </a>
              ))}
            </div>
          </div>

          {/* Phone */}
          <div className="flex flex-col rounded-2xl bg-white p-6 shadow-md dark:bg-slate-900">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-purple-100 dark:bg-purple-900/30">
              <Phone size={20} className="text-primary" />
            </div>
            <h2 className="mt-4 font-display text-xl font-bold text-navy dark:text-white">Call Us</h2>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
              Speak directly with the admissions office during school hours.
            </p>
            <div className="mt-4 flex flex-col gap-2">
              {PHONE_NUMBERS.map((p) => (
                <a
                  key={p.dial}
                  href={`tel:${p.dial}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-secondary px-4 py-2.5 text-sm font-bold text-navy transition hover:bg-secondary/90"
                >
                  <Phone size={15} /> {p.display}
                </a>
              ))}
            </div>
          </div>

          {/* Email */}
          <div className="flex flex-col rounded-2xl bg-white p-6 shadow-md dark:bg-slate-900">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-purple-100 dark:bg-purple-900/30">
              <Mail size={20} className="text-primary" />
            </div>
            <h2 className="mt-4 font-display text-xl font-bold text-navy dark:text-white">Email Us</h2>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
              For admissions inquiries, fee details, or general correspondence.
            </p>
            <div className="mt-4 flex flex-col gap-2">
              {EMAILS.map((email) => (
                <a
                  key={email}
                  href={`mailto:${email.replace("Additional inbox: ", "")}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-white transition hover:bg-primary-light"
                >
                  <Mail size={15} /> {email}
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Map */}
        <section className="overflow-hidden rounded-3xl bg-white shadow-lg dark:bg-slate-900">
          <div className="p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100 dark:bg-purple-900/30">
                <MapPin size={18} className="text-primary" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-navy dark:text-white">Find Us</h2>
                <p className="text-sm text-gray-600 dark:text-gray-300">{ADDRESS}</p>
              </div>
            </div>
          </div>

          <div className="relative h-72 w-full md:h-96">
            <iframe
              src={MAPS_EMBED}
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              title="Fruitful Vines Schools location"
            />
            <div className="absolute bottom-4 right-4">
              <a
                href={MAPS_DIRECTIONS}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-sm font-bold text-navy shadow-md transition hover:bg-gray-50"
              >
                <MapPin size={14} /> Get Directions
              </a>
            </div>
          </div>
        </section>

      </main>
    </>
  );
}
