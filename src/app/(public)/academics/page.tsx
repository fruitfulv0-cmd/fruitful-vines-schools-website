import type { Metadata } from "next";
import { siteMedia } from "@/lib/media/assetLinks";
import Image from "next/image";
import { buildPageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = buildPageMetadata({
  title: "Academics | Fruitful Vines Schools Ibadan",
  description:
    "Explore academics at Fruitful Vines Schools, supporting students with strong learning, character formation, and future-ready education.",
  path: "/academics",
});

const TRACKS = [
  {
    title: "Early Years (Crèche & Nursery)",
    points: ["Play-based learning", "Literacy and numeracy foundation", "Social-emotional development"],
    image: siteMedia.academics.academicsPageNurseryCard,
  },
  {
    title: "Primary School",
    points: ["Core subjects mastery", "Hands-on science exposure", "Creative and co-curricular activities"],
    image: siteMedia.academics.academicsPagePrimaryCard,
  },
  {
    title: "College",
    points: ["Junior and Senior Secondary curriculum", "Exam readiness and mentoring", "Leadership and discipline culture"],
    image: siteMedia.academics.academicsPageCollegeCard,
  },
];

export default function AcademicsPage() {
  return (
    <>
      <section className="relative overflow-hidden py-20 text-navy dark:text-white">
        <div className="absolute inset-0 -z-20 bg-gradient-to-br from-white via-gray-50 to-[#f4eefc] dark:from-navy dark:to-primary" />
        <div className="section-shell text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-secondary">Learning</p>
          <h1 className="mt-3 font-display text-4xl font-extrabold md:text-5xl">Academics</h1>
          <p className="mx-auto mt-4 max-w-3xl text-sm text-navy/80 dark:text-white/85 md:text-base">
            Our curriculum is structured to build confidence, character, and strong academic outcomes
            from early years through secondary education.
          </p>
        </div>
      </section>

      <section className="section-shell py-16">
        <div className="space-y-6">
          {TRACKS.map((track) => (
            <article key={track.title} className="grid gap-5 rounded-3xl bg-white p-6 shadow-lg md:grid-cols-[220px_1fr] dark:bg-slate-900">
              <div className="relative h-44 overflow-hidden rounded-2xl md:h-full">
                <Image src={track.image} alt={`${track.title} at Fruitful Vines Schools in Akobo Ibadan`} fill className="object-cover" />
              </div>
              <div>
                <h2 className="font-display text-2xl font-bold text-navy dark:text-white">{track.title}</h2>
                <ul className="mt-4 space-y-2">
                  {track.points.map((point) => (
                    <li key={point} className="text-sm text-muted-light dark:text-gray-300">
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
