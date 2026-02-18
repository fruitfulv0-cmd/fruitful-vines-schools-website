import type { Metadata } from "next";
import BlogGrid from "@/components/blog/BlogGrid";
import { getPublishedPosts } from "@/lib/notion/queries";

export const metadata: Metadata = {
  title: "Blog & News",
  description:
    "Notion-powered blog posts, school updates, and stories from Fruitful Vines Schools.",
};

export const revalidate = 900;

export default async function BlogPage() {
  const posts = await getPublishedPosts().catch(() => []);

  return (
    <>
      <section className="relative overflow-hidden py-20 text-navy dark:text-white">
        <div className="absolute inset-0 -z-20 bg-gradient-to-br from-white via-gray-50 to-[#f4eefc] dark:from-navy dark:to-primary" />
        <div className="section-shell">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-secondary">Blog & Resources</p>
          <h1 className="mt-2 font-display text-4xl font-extrabold md:text-5xl">Notion-Powered School Updates</h1>
          <p className="mt-4 max-w-3xl text-sm text-navy/80 dark:text-white/85 md:text-base">
            Our blog cards are built from Notion CMS content, including title, cover image,
            author, tags, and publication date.
          </p>
        </div>
      </section>

      <section className="section-shell py-14">
        <BlogGrid posts={posts} />
      </section>
    </>
  );
}
