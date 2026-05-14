import type { Metadata } from "next";
import BlogGrid from "@/components/blog/BlogGrid";
import { blogService } from "@/blog/service/blogService";
import { buildPageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = buildPageMetadata({
  title: "Blog & News | Fruitful Vines Schools Ibadan",
  description:
    "School updates, educational resources, and stories from Fruitful Vines Schools in Akobo, Ibadan.",
  path: "/blog",
});

export const revalidate = 3600;

export default async function BlogPage() {
  const posts = await blogService.listPublishedCards().catch(() => []);

  return (
    <>
      <section className="relative overflow-hidden py-20 text-navy dark:text-white">
        <div className="absolute inset-0 -z-20 bg-gradient-to-br from-white via-gray-50 to-[#f4eefc] dark:from-navy dark:to-primary" />
        <div className="section-shell">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-secondary">Blog & Resources</p>
          <h1 className="mt-2 font-display text-4xl font-extrabold md:text-5xl">School Updates & Stories</h1>
          <p className="mt-4 max-w-3xl text-sm text-navy/80 dark:text-white/85 md:text-base">
            Stay up to date with the latest news, educational resources, and stories from the Fruitful Vines Schools community.
          </p>
        </div>
      </section>

      <section className="section-shell py-14">
        <BlogGrid posts={posts} />
      </section>
    </>
  );
}
