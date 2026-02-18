import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Our Schools",
  description: "Explore Fruitful Vines Schools from Crèche to College.",
};

const PROGRAMS = [
  {
    title: "Crèche",
    summary: "A caring home-away-from-home for early childhood growth.",
    image: "/assets/images/programs/creche.png",
    points: ["Safe care routines", "Guided play", "Early social skills"],
  },
  {
    title: "Nursery",
    summary: "Play-based learning that builds confidence and foundational literacy.",
    image: "/assets/images/programs/nursery.png",
    points: ["Phonics and numeracy", "Creativity sessions", "Faith-based values"],
  },
  {
    title: "Primary",
    summary: "Strong academic pathways with leadership and discipline training.",
    image: "/assets/images/programs/primary.png",
    points: ["Core subject excellence", "Practical learning", "Character education"],
  },
  {
    title: "College",
    summary: "Comprehensive secondary education with exam readiness and mentorship.",
    image: "/assets/images/programs/college.png",
    points: ["WAEC/NECO focus", "Digital learning", "Career development"],
  },
];

export default function SchoolsPage() {
  return (
    <>
      <section className="relative overflow-hidden py-20 text-white">
        <div className="absolute inset-0 -z-20 bg-gradient-to-br from-navy to-primary" />
        <div className="section-shell text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-secondary">Learning Stages</p>
          <h1 className="mt-3 font-display text-4xl font-extrabold md:text-5xl">Our Schools</h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm text-white/85 md:text-base">
            One learning journey, carefully structured from early childhood to secondary education.
          </p>
        </div>
      </section>

      <section className="section-shell py-16">
        <div className="grid gap-6 md:grid-cols-2">
          {PROGRAMS.map((program) => (
            <article key={program.title} className="overflow-hidden rounded-3xl bg-white shadow-lg">
              <div className="relative h-56">
                <Image src={program.image} alt={program.title} fill className="object-cover" />
              </div>
              <div className="p-6">
                <h2 className="font-display text-2xl font-bold text-navy">{program.title}</h2>
                <p className="mt-3 text-sm leading-relaxed text-muted-light">{program.summary}</p>
                <ul className="mt-4 space-y-2">
                  {program.points.map((point) => (
                    <li key={point} className="text-sm text-navy">
                      <span className="mr-2 text-secondary">●</span>
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
