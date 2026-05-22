import { siteMedia } from "@/lib/media/assetLinks";
import Image from "next/image";
import Link from "next/link";

export default function EnrolCTA() {
  return (
    <section className="py-20">
      <div className="section-shell">
        <div className="grid items-center gap-8 rounded-3xl bg-gradient-to-br from-white to-[#efe7fb] p-7 text-navy shadow-xl md:grid-cols-[260px_1fr] md:p-10 dark:from-navy dark:to-primary dark:text-white">
          <div className="relative mx-auto h-56 w-56 overflow-hidden rounded-full border-4 border-white/70 dark:border-white/50">
            <Image
              src={siteMedia.home.enrollCtaSectionBg}
              alt="Happy Fruitful Vines student"
              fill
              className="object-cover"
            />
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#972B7C] dark:text-[#972B7C]">Admissions Open</p>
            <h2 className="mt-2 font-display text-3xl font-bold md:text-4xl">Enrol Your Child Today</h2>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-navy/80 dark:text-white/85">
              Join a community that combines strong academics, digital readiness, and character formation.
              Start your child&apos;s journey with Fruitful Vines Schools.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/admissions" className="brand-btn bg-navy text-white hover:bg-primary dark:bg-secondary dark:text-navy dark:hover:bg-white">
                Begin Application
              </Link>
              <Link href="/contact" className="brand-btn border border-navy/30 text-navy hover:bg-navy/5 dark:border-white/60 dark:text-white dark:hover:bg-white dark:hover:text-navy">
                Contact Admissions
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
