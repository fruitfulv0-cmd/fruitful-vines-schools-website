import type { Metadata } from "next";
import { MapPin, Phone, Mail } from "lucide-react";
import ContactForm from "@/components/marketing/ContactForm";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Get in touch with Fruitful Vines Schools admissions and support teams.",
};

const ITEMS = [
  {
    title: "Visit",
    text: "Elewuro Area, Off Akobo-Olorunda Road, Ibadan.",
    icon: MapPin,
  },
  {
    title: "Call",
    text: "(+234) 706 044 9278 | 0816 203 1717",
    icon: Phone,
  },
  {
    title: "Email",
    text: "info@fruitfulvines.com",
    icon: Mail,
  },
];

export default function ContactPage() {
  return (
    <>
      <section className="section-shell py-16">
        <div className="rounded-3xl bg-white p-8 shadow-lg md:p-10">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Contact</p>
          <h1 className="mt-2 font-display text-4xl font-extrabold text-navy">Talk To Our Team</h1>
          <p className="mt-4 max-w-2xl text-sm text-muted-light">
            Questions about admissions, fees, or student services? Reach out and we&apos;ll respond quickly.
          </p>
          <div className="mt-7 grid gap-4 md:grid-cols-3">
            {ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <article key={item.title} className="rounded-2xl bg-background-light p-4">
                  <Icon size={18} className="text-navy" />
                  <h2 className="mt-2 font-display text-xl font-bold text-navy">{item.title}</h2>
                  <p className="mt-2 text-xs leading-relaxed text-muted-light">{item.text}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section-shell pb-14">
        <ContactForm />
      </section>
    </>
  );
}
