import { siteMedia } from "@/lib/media/assetLinks";
import Image from "next/image";
import Link from "next/link";

export default function OurTeamSection() {
  return (
    <section className="py-20">
      <div className="section-shell grid gap-7 lg:grid-cols-[1fr_1.1fr]">
        <div className="relative min-h-[320px] overflow-hidden rounded-3xl shadow-lg">
          <Image
            src={siteMedia.home.ourTeamSectionImage}
            alt="Fruitful Vines Schools educators and leadership team"
            fill
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy/80 to-transparent" />
        </div>

        <div className="rounded-3xl bg-white p-8 shadow-lg dark:bg-slate-900 dark:border-white/10">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary dark:text-primary-darkMode">Our People</p>
          <h2 className="mt-2 font-display text-3xl font-bold text-navy dark:text-white md:text-4xl">Guided By Dedicated Educators</h2>
          <p className="mt-5 text-sm leading-relaxed text-muted-light dark:text-gray-300">
            Our governing board, school leaders, and academic staff bring years of classroom
            experience and a clear vision for raising balanced, high-performing learners.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-muted-light dark:text-gray-300">
            We invest in continuous teacher development, student welfare support, and strong
            communication with families.
          </p>
          <Link href="/about/our-team" className="brand-btn-primary mt-7">
            Meet the Team
          </Link>
        </div>
      </div>
    </section>
  );
}
