import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Frequently asked questions about admissions and school operations.",
};

const FAQS = [
  {
    q: "How do I apply for admission?",
    a: "Start from the Admissions page, submit your inquiry, and our admissions team will guide you through screening and enrollment.",
  },
  {
    q: "What classes are available?",
    a: "We run Crèche, Nursery, Primary, and College classes with age-appropriate curriculum and pastoral support.",
  },
  {
    q: "Do you provide extracurricular activities?",
    a: "Yes. Students participate in sports, clubs, cultural events, leadership programs, and creative arts activities.",
  },
  {
    q: "How can parents contact the school?",
    a: "Use our Contact page, call the school lines, or attend scheduled Parent-Teacher meetings and forums.",
  },
  {
    q: "Is there a school portal?",
    a: "Yes, families and staff can access dedicated portal login flows through the School Portal link in the header.",
  },
];

export default function FaqPage() {
  return (
    <>
      <section className="section-shell py-16">
        <div className="rounded-3xl bg-white p-8 shadow-lg md:p-10 dark:bg-slate-900">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#972B7C]">Support</p>
          <h1 className="mt-2 font-display text-4xl font-extrabold text-navy dark:text-white">Frequently Asked Questions</h1>
          <p className="mt-4 max-w-3xl text-sm text-muted-light dark:text-gray-300">
            Answers to common questions from parents and guardians.
          </p>
        </div>
      </section>

      <section className="section-shell pb-16">
        <div className="space-y-4">
          {FAQS.map((item) => (
            <article key={item.q} className="rounded-2xl bg-white p-6 shadow-md dark:bg-slate-900">
              <h2 className="font-display text-xl font-bold text-navy dark:text-white">{item.q}</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-light dark:text-gray-300">{item.a}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
