import type { Metadata } from "next";
import { siteMedia } from "@/lib/media/assetLinks";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Events",
  description: "Upcoming and recent events at Fruitful Vines Schools.",
};

const UPCOMING = [
  { title: "Inter-House Sports", date: "March 16, 2026", venue: "Main Sports Field" },
  { title: "Parents-Teachers Forum", date: "April 4, 2026", venue: "Multipurpose Hall" },
  { title: "Cultural & Arts Day", date: "May 9, 2026", venue: "College Campus" },
];

const HIGHLIGHTS = [
  siteMedia.gallery(12),
  siteMedia.gallery(18),
  siteMedia.gallery(24),
  siteMedia.gallery(30),
];

export default function EventsPage() {
  return (
    <>
      <section className="section-shell py-16">
        <div className="rounded-3xl bg-white p-8 shadow-lg md:p-10 dark:bg-slate-900">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">School Life</p>
          <h1 className="mt-2 font-display text-4xl font-extrabold text-navy dark:text-white">Events & Activities</h1>
          <p className="mt-4 max-w-3xl text-sm text-muted-light dark:text-gray-300">
            Keep up with our academic events, family engagement sessions, and student-centered activities.
          </p>
        </div>
      </section>

      <section className="section-shell pb-10">
        <h2 className="mb-4 font-display text-2xl font-bold text-navy dark:text-white">Upcoming Events</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {UPCOMING.map((event) => (
            <article key={event.title} className="rounded-2xl bg-white p-5 shadow-md dark:bg-slate-900">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">{event.date}</p>
              <h3 className="mt-2 font-display text-xl font-bold text-navy dark:text-white">{event.title}</h3>
              <p className="mt-2 text-sm text-muted-light dark:text-gray-300">Venue: {event.venue}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section-shell pb-16">
        <h2 className="mb-4 font-display text-2xl font-bold text-navy dark:text-white">Recent Highlights</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {HIGHLIGHTS.map((src, idx) => (
            <div key={src} className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-white shadow-md">
              <Image src={src} alt={`Event highlight ${idx + 1}`} fill className="object-cover" />
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
