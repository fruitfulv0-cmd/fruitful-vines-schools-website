import { ShieldCheck, Users, BookOpenText, Landmark, Sparkles } from "lucide-react";

const BENEFITS = [
  {
    title: "Safe Environment",
    desc: "Structured safeguarding, attentive staff, and a secure atmosphere for every child.",
    icon: ShieldCheck,
  },
  {
    title: "Qualified Teachers",
    desc: "Experienced educators dedicated to measurable student growth and mentorship.",
    icon: Users,
  },
  {
    title: "Academic Strength",
    desc: "A broad curriculum designed for strong outcomes in literacy, STEM, and leadership.",
    icon: BookOpenText,
  },
  {
    title: "Modern Facilities",
    desc: "Well-equipped classrooms and learning spaces that support practical education.",
    icon: Landmark,
  },
  {
    title: "Godly Heritage",
    desc: "Values-based development rooted in integrity, service, and personal discipline.",
    icon: Sparkles,
  },
];

export default function BenefitsSection() {
  return (
    <section className="bg-gradient-to-br from-white via-gray-50 to-[#f4eefc] py-20 text-navy dark:from-slate-950 dark:to-slate-900 dark:text-white">
      <div className="section-shell">
        <div className="mb-12 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#972B7C] dark:text-[#972B7C]">Why Parents Choose Us</p>
          <h2 className="mt-2 font-display text-3xl font-bold md:text-4xl">Benefits At Fruitful Vines</h2>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          {BENEFITS.map((item) => {
            const Icon = item.icon;
            return (
              <article key={item.title} className="rounded-2xl border border-navy/10 bg-white p-5 shadow-sm dark:border-white/15 dark:bg-white/5">
                <div className="mb-4 inline-flex rounded-xl bg-primary/10 p-2.5 dark:bg-secondary/20">
                  <Icon size={18} className="text-primary dark:text-secondary" />
                </div>
                <h3 className="font-display text-lg font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-light dark:text-white/75">{item.desc}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
