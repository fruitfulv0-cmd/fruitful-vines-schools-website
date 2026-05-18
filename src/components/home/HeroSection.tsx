
"use client";
import Image from "next/image";
import Link from "next/link";
import { siteMedia } from "@/lib/media/assetLinks";
import { useEffect, useState } from "react";

export default function HeroSection() {
  const [bg, setBg] = useState(siteMedia.home.heroSectionMain);

  useEffect(() => {
    // Only run on client
    if (typeof window !== "undefined") {
      const splashShown = window.localStorage.getItem("fv-hero-splash-shown");
      if (!splashShown) {
        setBg(siteMedia.home.heroSectionSplash);
        const timer = setTimeout(() => {
          setBg(siteMedia.home.heroSectionMain);
          window.localStorage.setItem("fv-hero-splash-shown", "1");
        }, 10000);
        return () => clearTimeout(timer);
      }
    }
  }, []);

  return (
    <header className="relative overflow-hidden pb-20 pt-16 text-navy md:pb-28 md:pt-24 dark:text-white">
      <div className="absolute inset-0 -z-20 bg-gradient-to-br from-gray-100/60 via-gray-50/40 to-violet-100/30 dark:from-navy/80 dark:via-[#1b365f]/70 dark:to-primary/60" />
      <div className="absolute inset-0 -z-10 opacity-60 dark:opacity-70">
        <Image
          src={bg}
          alt="Fruitful Vines Schools students in Ibadan"
          fill
          className="object-cover"
          priority
        />
      </div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-white/80 via-white/40 to-transparent dark:from-[#071226]/60 dark:via-[#071226]/30" />

      <div className="section-shell grid items-end gap-10 lg:grid-cols-[1.3fr_1fr]">
        <div className="animate-float-up">
          <p className="mb-4 inline-flex rounded-full border border-navy/20 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] dark:border-white/35" style={{ color: "#D10202" }}>
            Raising positive change agents
          </p>
          <h1 className="font-display text-4xl font-extrabold leading-tight md:text-6xl">
            <span className="block">Welcome to Fruitful Vines Schools, a home for all who desire to be great</span>
          </h1>
          <div className="mt-2 mb-2">
                  <span className="block text-lg font-semibold tracking-wide">
                    <span style={{ color: '#EE0000' }}>Creche</span>
                    <span className="mx-1">•</span>
                    <span style={{ color: '#80340D' }}>Nursery</span>
                    <span className="mx-1">•</span>
                    <span style={{ color: '#3A7C22' }}>Primary</span>
                    <span className="mx-1">•</span>
                    <span style={{ color: '#77206D' }}>College</span>
                  </span>
          </div>
           <p className="mt-6 max-w-2xl text-lg font-semibold text-navy md:text-xl dark:text-white">
            Fruitful Vines Schools is a faith-based academic institution in Akobo, Ibadan. It is a citadel of learning that provides world-class and all-round education with emphasis on academic and moral excellence.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/admissions" className="brand-btn-primary bg-navy text-white dark:bg-secondary dark:text-navy dark:hover:bg-white">
              Start Admission
            </Link>
            <Link href="/portal/login" className="brand-btn rounded-full border border-navy/30 px-6 py-3 font-semibold text-navy hover:bg-navy/5 dark:border-white/70 dark:text-white dark:hover:bg-white dark:hover:text-navy">
              Portal Login
            </Link>
          </div>
        </div>

        <div className="glass-card animate-float-up p-5 [animation-delay:180ms] dark:border-white/10 dark:bg-slate-900/90">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-light dark:text-gray-300">2026 Admission Window</p>
          <h2 className="mt-3 font-display text-2xl font-bold text-navy dark:text-white">Secure a Place Early</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-light dark:text-gray-300">
            Applications are open for all levels. Book a campus visit and speak directly
            with our admissions team.
          </p>
          <div className="mt-5 grid grid-cols-2 gap-3 text-center">
            <div className="rounded-xl bg-background-light p-4 dark:bg-slate-800">
              <p className="font-display text-2xl font-bold text-primary dark:text-primary-darkMode">4</p>
              <p className="text-xs font-medium text-muted-light dark:text-gray-300">Campuses</p>
            </div>
            <div className="rounded-xl bg-background-light p-4 dark:bg-slate-800">
              <p className="font-display text-2xl font-bold text-primary dark:text-primary-darkMode">12+</p>
              <p className="text-xs font-medium text-muted-light dark:text-gray-300">Years</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
