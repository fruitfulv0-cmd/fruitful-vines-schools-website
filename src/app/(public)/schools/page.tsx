import type { Metadata } from "next";
import { siteMedia } from "@/lib/media/assetLinks";
import Image from "next/image";
import { buildPageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = buildPageMetadata({
  title: "Our Schools | Fruitful Vines Schools Ibadan",
  description:
    "Explore Fruitful Vines Schools in Akobo, Ibadan from Crèche to College.",
  path: "/schools",
});

const PROGRAMS = [
  {
    title: "Crèche",
    summary: "A caring home-away-from-home for early childhood growth.",
    image: siteMedia.schools.schoolsPageCrecheCard,
    points: ["Safe care routines", "Guided play", "Early social skills"],
  },
  {
    title: "Nursery",
    summary: "Play-based learning that builds confidence and foundational literacy.",
    image: siteMedia.schools.schoolsPageNurseryCard,
    points: ["Phonics and numeracy", "Creativity sessions", "Faith-based values"],
  },
  {
    title: "Primary",
    summary: "Strong academic pathways with leadership and discipline training.",
    image: siteMedia.schools.schoolsPagePrimaryCard,
    points: ["Core subject excellence", "Practical learning", "Character education"],
  },
  {
    title: "College",
    summary: "Comprehensive secondary education with exam readiness and mentorship.",
    image: siteMedia.schools.schoolsPageCollegeCard,
    points: ["WAEC/NECO focus", "Digital learning", "Career development"],
  },
];

export default function SchoolsPage() {
  return (
    <>
      <section className="relative overflow-hidden py-20 text-navy dark:text-white">
        <div className="absolute inset-0 -z-20 bg-gradient-to-br from-white via-gray-50 to-[#f4eefc] dark:from-navy dark:to-primary" />
        <div className="section-shell text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-secondary">Learning Stages</p>
          <h1 className="mt-3 font-display text-4xl font-extrabold md:text-5xl">Our Schools</h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm text-navy/80 dark:text-white/85 md:text-base">
            One learning journey, carefully structured from early childhood to secondary education.
          </p>
        </div>
      </section>

      <section className="section-shell py-16">
        <div className="grid gap-6 md:grid-cols-2">
          {PROGRAMS.map((program) => (
            <article key={program.title} className="overflow-hidden rounded-3xl bg-white shadow-lg dark:bg-slate-900 dark:border-white/10">
              <div className="relative h-96">
                <Image src={program.image} alt={`${program.title} students at Fruitful Vines Schools in Ibadan`} fill className="object-cover" />
              </div>
              <div className="p-6">
                <h2 className="font-display text-2xl font-bold text-navy dark:text-white">{program.title}</h2>
                <p className="mt-3 text-sm leading-relaxed text-muted-light dark:text-gray-300">{program.summary}</p>
                <ul className="mt-4 space-y-2">
                  {program.points.map((point) => (
                    <li key={point} className="text-sm text-navy dark:text-gray-100">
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
