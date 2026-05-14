import { MapPin, Phone, Mail } from "lucide-react";

const CONTACT_ITEMS = [
  {
    title: "Visit Campus",
    text: "Elewuro, Off Ojurini-Olorunda Road, Akobo, Ibadan, Oyo State, Nigeria",
    icon: MapPin,
    type: "address" as const,
    href: "https://maps.google.com/?q=Elewuro,+Off+Ojurini-Olorunda+Road,+Akobo,+Ibadan,+Oyo+State",
  },
  {
    title: "Call Us",
    items: [
      { text: "+234 706 044 9278", href: "tel:+2347060449278" },
      { text: "Additional line: 0816 203 1717", href: "tel:+2348162031717" },
    ],
    icon: Phone,
    type: "phone" as const,
  },
  {
    title: "Email Us",
    items: [
      { text: "fvcollege@gmail.com", href: "mailto:fvcollege@gmail.com" },
      { text: "Additional inbox: fvineschool@gmail.com", href: "mailto:fvineschool@gmail.com" },
    ],
    icon: Mail,
    type: "email" as const,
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
              <article key={item.title} className="rounded-2xl bg-white p-6 shadow-lg dark:bg-slate-900 transition-colors duration-300 hover:bg-navy/5 dark:hover:bg-white/5">
                <div className="mb-4 inline-flex rounded-xl bg-navy/10 p-2.5 text-navy dark:bg-white/10 dark:text-white">
                  <Icon size={18} />
                </div>
                <h3 className="font-display text-xl font-bold text-navy dark:text-white">{item.title}</h3>

                {item.type === "address" ? (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 block text-sm leading-relaxed text-muted-light hover:text-navy dark:text-gray-300 dark:hover:text-white transition-colors cursor-pointer"
                  >
                    {item.text}
                  </a>
                ) : (
                  <div className="mt-2 space-y-1">
                    {item.items?.map((link) => (
                      <a
                        key={link.text}
                        href={link.href}
                        className="block text-sm leading-relaxed text-muted-light hover:text-navy dark:text-gray-300 dark:hover:text-white transition-colors cursor-pointer"
                      >
                        {link.text}
                      </a>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
