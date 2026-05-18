"use client";

import { siteMedia } from "@/lib/media/assetLinks";
import { useState, useEffect } from "react";
import Image from "next/image";

const SCHOOLS = [
  {
    id: "creche",
    name: <span style={{ color: '#EE0000' }}>Crèche</span>,
    image: siteMedia.home.ourSchoolsTabCrecheImage,
    blurb:
      "A nurturing environment where children feel secure, curious, and excited to learn.",
    features: ["Small class groups", "Daily play-and-learn routine", "Trained caregivers"],
    accent: "bg-brand-blue",
  },
  {
    id: "nursery",
    name: <span style={{ color: '#80340D' }}>Nursery</span>,
    image: siteMedia.home.ourSchoolsTabNurseryImage,
    blurb:
      "Early literacy, numeracy, and confidence-building through structured playful learning.",
    features: ["Phonics-rich classrooms", "Creative art and music", "Faith-based formation"],
    accent: "bg-brand-green",
  },
  {
    id: "primary",
    name: <span style={{ color: '#3A7C22' }}>Primary</span>,
    image: siteMedia.home.ourSchoolsTabPrimaryImage,
    blurb:
      "A balanced curriculum that develops critical thinking, discipline, and leadership.",
    features: ["Strong core subjects", "Science and discovery", "Character training"],
    accent: "bg-brand-red",
  },
  {
    id: "college",
    name: <span style={{ color: '#77206D' }}>College</span>,
    image: siteMedia.home.ourSchoolsTabCollegeImage,
    blurb:
      "Comprehensive secondary education preparing students for excellent exam outcomes.",
    features: ["Exam-focused mentorship", "Digital learning support", "Career readiness"],
    accent: "bg-brand-yellow",
  },
];

export default function OurSchoolsTabs() {
  const [active, setActive] = useState("creche");
  const current = SCHOOLS.find((s) => s.id === active) ?? SCHOOLS[0];

  useEffect(() => {
    const interval = setInterval(() => {
      setActive((prev) => {
        const currentIndex = SCHOOLS.findIndex((s) => s.id === prev);
        const nextIndex = (currentIndex + 1) % SCHOOLS.length;
        return SCHOOLS[nextIndex].id;
      });
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <section className="py-20">
      <div className="section-shell">
        <div className="mb-10 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Our Schools</p>
          <h2 className="mt-2 font-display text-3xl font-bold text-navy dark:text-white md:text-4xl">Choose The Right Stage</h2>
        </div>

        <div className="rounded-3xl bg-white p-5 shadow-lg md:p-8 dark:bg-slate-900">
          <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
            <div className="flex flex-col gap-2">
              {SCHOOLS.map((school) => {
                const activeState = active === school.id;
                return (
                  <button
                    key={school.id}
                    onClick={() => setActive(school.id)}
                    className={`rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${
                      activeState ? `${school.accent} text-white shadow` : "bg-background-light text-navy hover:bg-navy/10 dark:bg-slate-800 dark:text-white dark:hover:bg-white/10"
                    }`}
                  >
                    {school.name}
                  </button>
                );
              })}
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="relative h-64 overflow-hidden rounded-2xl md:h-full">
                <Image src={current.image} alt={`${current.name} classroom at Fruitful Vines Schools in Akobo Ibadan`} fill className="object-cover" />
              </div>
              <div className="rounded-2xl bg-background-light p-6 dark:bg-slate-800">
                <h3 className="font-display text-3xl font-bold text-navy dark:text-white">{current.name}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-light dark:text-gray-300">{current.blurb}</p>
                <ul className="mt-5 space-y-3">
                  {current.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-sm text-navy dark:text-gray-100">
                      <span className="mt-0.5 text-secondary">●</span>
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
