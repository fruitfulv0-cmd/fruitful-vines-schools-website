import type { Metadata } from "next";
import { siteMedia } from "@/lib/media/assetLinks";
import Image from "next/image";
import Link from "next/link";
import { buildPageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = buildPageMetadata({
  title: "About Fruitful Vines Schools Ibadan",
  description:
    "Learn about Fruitful Vines Schools, officially Fruitful Vines Comprehensive College, a faith-driven school in Akobo, Ibadan.",
  path: "/about",
});

const VALUES = [
  {
    title: "Excellence",
    body: "We pursue high standards in teaching, learning outcomes, and student conduct.",
  },
  {
    title: "Integrity",
    body: "We shape students to be principled, accountable, and trustworthy in all settings.",
  },
  {
    title: "Service",
    body: "We nurture compassionate learners who lead and serve their communities.",
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="section-shell py-16">
        <div className="grid gap-7 lg:grid-cols-[1.2fr_1fr]">
          <div className="rounded-3xl bg-white p-8 shadow-lg md:p-10 dark:bg-slate-900">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#972B7C]">About Fruitful Vines</p>
            <h1 className="mt-2 font-display text-4xl font-extrabold text-navy dark:text-white">Growing Minds, Shaping Character</h1>
            <p className="mt-5 text-sm leading-relaxed text-muted-light dark:text-gray-300">
              Fruitful Vines Schools provides holistic education that combines faith, strong academics,
              leadership development, and practical life skills. We are committed to helping every child
              discover purpose and graduate with confidence.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-muted-light dark:text-gray-300">
              Our leadership team and teachers work closely with parents to build a strong learning culture
              centered on discipline, curiosity, and measurable growth.
            </p>
            <Link href="/about/our-team" className="brand-btn-primary mt-7">
              Meet Our Team
            </Link>
          </div>
          <div className="relative min-h-[320px] overflow-hidden rounded-3xl shadow-lg">
            <Image src={siteMedia.about.growingMindsImage} alt="Fruitful Vines Schools students learning in Ibadan" fill className="object-cover" />
          </div>
        </div>
      </section>

      <section className="section-shell pb-16">
        <div className="grid gap-4 md:grid-cols-3">
          {VALUES.map((value) => (
            <article key={value.title} className="rounded-2xl bg-white p-6 shadow-lg dark:bg-slate-900">
              <h2 className="font-display text-2xl font-bold text-navy dark:text-white">{value.title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-light dark:text-gray-300">{value.body}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
