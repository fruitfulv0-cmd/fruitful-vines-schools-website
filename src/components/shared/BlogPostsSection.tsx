import Image from "next/image";
import Link from "next/link";

const POSTS = [
  {
    title: "Environmental Education Programme",
    image: "/assets/images/announcements/EnrollA.png",
    tag: "Programme",
  },
  {
    title: "Fruitful Vines Entrance Examination",
    image: "/assets/images/announcements/entrance-exam.png",
    tag: "Admissions",
  },
  {
    title: "Outstanding BECE Result Highlights",
    image: "/assets/images/announcements/bece-result.png",
    tag: "Achievement",
  },
];

export default function BlogPostsSection() {
  return (
    <section className="pb-20 pt-8">
      <div className="section-shell">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary dark:text-primary-darkMode">From Our Blog</p>
            <h2 className="mt-2 font-display text-3xl font-bold text-navy dark:text-white md:text-4xl">Latest Updates</h2>
          </div>
          <Link href="/blog" className="hidden text-sm font-semibold text-navy hover:text-primary dark:text-white dark:hover:text-secondary md:inline">
            View all posts
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {POSTS.map((post) => (
            <article key={post.title} className="overflow-hidden rounded-2xl bg-white shadow-lg dark:bg-slate-900">
              <div className="relative h-48">
                <Image src={post.image} alt={post.title} fill className="object-cover" />
              </div>
              <div className="p-5">
                <span className="rounded-full bg-secondary/20 px-3 py-1 text-xs font-semibold text-navy dark:text-white">{post.tag}</span>
                <h3 className="mt-3 font-display text-lg font-bold text-navy dark:text-white">{post.title}</h3>
                <Link href="/blog" className="mt-5 inline-block text-sm font-semibold text-primary hover:text-navy dark:text-primary-darkMode dark:hover:text-secondary">
                  Read more
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
