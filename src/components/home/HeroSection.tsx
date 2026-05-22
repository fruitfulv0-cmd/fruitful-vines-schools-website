
"use client";
import Image from "next/image";
import Link from "next/link";
import { Award, ArrowRight, UserRound } from "lucide-react";
import { siteMedia } from "@/lib/media/assetLinks";

export default function HeroSection() {
  return (
    <header className="relative isolate overflow-hidden bg-white pb-20 pt-16 text-navy md:pb-28 md:pt-24 dark:bg-[#050E1D] dark:text-white">
      <div className="absolute inset-0 z-0 bg-gradient-to-br from-[#f7f2fb] via-white to-[#eadcf7] dark:from-[#050b16] dark:via-[#0a1424] dark:to-[#160f29]" />
      <div className="absolute inset-y-0 left-1/2 z-0 h-full w-full max-w-[92rem] -translate-x-1/2 px-3 sm:px-5 lg:px-6">
        <div className="relative h-full min-h-[620px] overflow-hidden md:min-h-[720px]">
          <div className="absolute inset-0 opacity-92 dark:opacity-62">
            <Image
              src={siteMedia.home.heroSectionBg}
              alt="Fruitful Vines Schools students in Ibadan"
              fill
              className="object-cover object-center"
              priority
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-white via-white/90 to-white/58 dark:from-[rgba(5,12,28,0.88)] dark:via-[rgba(5,12,28,0.70)] dark:to-[rgba(5,12,28,0.45)]" />
          <div className="absolute right-[8%] top-[24%] hidden h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(126,34,206,0.28)_0%,rgba(126,34,206,0.10)_38%,rgba(126,34,206,0)_72%)] blur-3xl dark:block" />
        </div>
      </div>

      <div className="section-shell relative z-10 grid items-start gap-10 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="animate-float-up pt-6 lg:pt-10">
          <p className="mb-7 inline-flex w-fit items-center gap-2 rounded-full border border-primary/20 bg-white/88 px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.24em] text-primary shadow-sm backdrop-blur-sm dark:border-[rgba(216,180,254,0.35)] dark:bg-[rgba(255,255,255,0.08)] dark:text-[#E9D5FF]">
            <Award className="h-3.5 w-3.5" />
            Raising positive change agents
          </p>
          <h1 className="max-w-4xl font-display text-5xl font-extrabold leading-[0.95] text-navy md:text-7xl dark:text-white">
            <span className="block dark:text-white">Welcome to</span>
            <span className="mt-3 block text-primary dark:bg-[linear-gradient(135deg,#D8B4FE_0%,#C084FC_52%,#A855F7_100%)] dark:bg-clip-text dark:text-transparent">
              Fruitful Vines Schools
            </span>
          </h1>
          <p className="mt-5 max-w-2xl text-base font-medium italic tracking-[0.01em] text-navy/80 md:text-xl md:leading-tight dark:text-[#CBD5E1]">
            A home for all who desire to be great.
          </p>
          <div className="mb-2 mt-8">
            <span className="inline-flex flex-wrap items-center gap-3 rounded-full border border-navy/10 bg-white/84 px-6 py-4 text-base font-semibold uppercase tracking-[0.18em] text-navy/90 shadow-sm backdrop-blur-sm dark:border-[rgba(255,255,255,0.14)] dark:bg-[rgba(255,255,255,0.08)] dark:text-[#F8FAFC]">
              <span>Creche</span>
              <span className="text-primary/45 dark:text-[#C084FC]">•</span>
              <span>Nursery</span>
              <span className="text-primary/45 dark:text-[#C084FC]">•</span>
              <span>Primary</span>
              <span className="text-primary/45 dark:text-[#C084FC]">•</span>
              <span>College</span>
            </span>
          </div>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link href="/admissions" className="inline-flex items-center gap-4 rounded-full bg-primary px-8 py-4 text-lg font-semibold text-white shadow-lg transition hover:bg-[#4c2268] dark:bg-[linear-gradient(135deg,#7E22CE,#581C87)] dark:text-white dark:shadow-[0_16px_40px_rgba(126,34,206,0.28)] dark:hover:brightness-110">
              Start Admission
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-navy dark:bg-white dark:text-[#581C87]">
                <ArrowRight className="h-5 w-5" />
              </span>
            </Link>
            <Link href="/portal/login" className="inline-flex items-center gap-4 rounded-full border border-primary/30 bg-white/78 px-8 py-4 text-lg font-semibold text-navy shadow-sm transition hover:bg-white dark:border-[rgba(255,255,255,0.18)] dark:bg-[rgba(255,255,255,0.08)] dark:text-[#F8FAFC] dark:hover:bg-[rgba(255,255,255,0.12)]">
              Portal Login
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-primary/20 bg-white text-navy dark:border-[rgba(255,255,255,0.16)] dark:bg-[rgba(255,255,255,0.12)] dark:text-white">
                <UserRound className="h-5 w-5" />
              </span>
            </Link>
          </div>
        </div>

        <div className="animate-float-up mt-14 self-start lg:mt-24 lg:justify-self-end [animation-delay:180ms]">
          <div className="relative max-w-[24rem] overflow-hidden rounded-[1.5rem] border border-primary/10 bg-white/92 shadow-[0_20px_54px_rgba(11,31,58,0.14)] backdrop-blur dark:w-full dark:max-w-[24rem] dark:border-[rgba(255,255,255,0.14)] dark:bg-[rgba(15,23,42,0.78)] dark:shadow-[0_20px_64px_rgba(0,0,0,0.45)]">
            <div className="absolute left-0 top-0 h-full w-16 bg-primary dark:w-[66px] dark:bg-[linear-gradient(180deg,#7E22CE,#4C1D95)]" />
            <div className="absolute left-0 top-0 h-full w-16 [clip-path:polygon(0_0,100%_0,100%_84%,50%_100%,0_84%)] bg-primary dark:w-[66px] dark:bg-[linear-gradient(180deg,#7E22CE,#4C1D95)]" />
            <div className="relative grid min-h-[220px] grid-cols-[64px_1fr] dark:min-h-[240px] dark:grid-cols-[66px_1fr] max-sm:grid-cols-1">
              <div className="flex items-start justify-center pt-7 text-white max-sm:justify-start max-sm:px-5 max-sm:pt-5">
                <Award className="h-9 w-9" strokeWidth={2.2} />
              </div>
              <div className="p-5 md:p-6 max-sm:pt-1">
                <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-primary dark:text-[#D8B4FE]">
                  Celebrating Excellence Since 2014
                </p>
                <p className="mt-4 max-w-md text-lg font-semibold leading-[1.45] text-navy dark:text-white">
                  Fruitful Vines Schools is a{" "}
                  <span className="text-primary dark:text-[#D8B4FE]">
                    faith-based academic institution
                  </span>{" "}
                  in Akobo, Ibadan.
                </p>
                <div className="my-4 h-px w-full bg-primary/18 dark:bg-[rgba(255,255,255,0.14)]" />
                <p className="max-w-md text-sm leading-7 text-navy/85 dark:text-[#CBD5E1]">
                  We provide world-class, all-round education with a strong emphasis on
                  academic excellence, moral discipline, and purposeful growth.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
