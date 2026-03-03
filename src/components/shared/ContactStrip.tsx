import { MapPin, Phone, Mail } from "lucide-react";

const CONTACT_ITEMS = [
  {
    title: "Visit Campus",
    text: "Elewuro Area, Off Akobo-Olorunda Road, Ibadan.",
    icon: MapPin,
  },
  {
    title: "Call Us",
    text: "(+234) 706 044 9278 | 0816 203 1717",
    icon: Phone,
  },
  {
    title: "Email Us",
    text: "fvcollege@gmail.com | fvineschool@gmail.com",
    icon: Mail,
  },
];

export default function ContactStrip() {
  return (
    <section className="pb-6">
      <div className="section-shell">
        <div className="grid gap-4 md:grid-cols-3">
          {CONTACT_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <article key={item.title} className="rounded-2xl bg-white p-6 shadow-lg dark:bg-slate-900">
                <div className="mb-4 inline-flex rounded-xl bg-navy/10 p-2.5 text-navy dark:bg-white/10 dark:text-white">
                  <Icon size={18} />
                </div>
                <h3 className="font-display text-xl font-bold text-navy dark:text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-light dark:text-gray-300">{item.text}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
