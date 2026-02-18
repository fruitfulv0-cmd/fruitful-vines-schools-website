import { getPublishedPosts } from "@/lib/notion/queries";
import BlogGrid from "@/components/blog/BlogGrid";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Blog & News",
  description: "Latest news, articles, and updates from Fruitful Vines Schools.",
};

// Revalidate every 15 minutes
export const revalidate = 900;

export default async function BlogPage() {
  const posts = await getPublishedPosts().catch(() => []);

  return (
    <>
      {/* Hero */}
      <div className="bg-navy dark:bg-gray-900 py-16 text-center">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-4">
            Blog &amp; News
          </h1>
          <p className="text-gray-300 max-w-xl mx-auto">
            Stories, updates, and insights from the Fruitful Vines community.
          </p>
        </div>
      </div>

      {/* Grid */}
      <section className="container mx-auto px-4 py-16">
        <BlogGrid posts={posts} />
      </section>
    </>
  );
}
