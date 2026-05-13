import Image from "next/image";
import Link from "next/link";
import { blogService } from "@/blog/service/blogService";
import { format } from "date-fns";
import { shouldBypassImageOptimization } from "@/components/blog/imageHosts";

export default async function BlogPostsSection() {
  const allPosts = await blogService.listPublishedCards().catch(() => []);
  const posts = allPosts.slice(0, 3);

  if (posts.length === 0) return null;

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
          {posts.map((post) => (
            <Link href={`/blog/${post.slug}`} key={post.slug} className="group overflow-hidden rounded-2xl bg-white shadow-lg dark:bg-slate-900 flex flex-col hover:shadow-xl transition-shadow w-full">
              <article className="flex flex-col flex-grow w-full">
                <div className="relative h-48">
                  {post.thumbnailUrl ? (
                    <Image
                      src={post.thumbnailUrl}
                      alt={post.title}
                      fill
                      className="object-cover"
                      unoptimized={shouldBypassImageOptimization(post.thumbnailUrl)}
                    />
                  ) : (
                    <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                      <span className="text-2xl font-bold text-gray-300">FV</span>
                    </div>
                  )}
                </div>
                <div className="p-5 flex flex-col flex-grow">
                  {post.tags?.[0] && (
                    <div>
                      <span className="rounded-full bg-secondary/20 px-3 py-1 text-xs font-semibold text-navy dark:text-white">{post.tags[0]}</span>
                    </div>
                  )}
                  <h3 className="mt-3 font-display text-lg font-bold text-navy dark:text-white line-clamp-2">{post.title}</h3>
                  <div className="mt-auto pt-4 flex items-center justify-between">
                    <span className="text-sm font-semibold text-primary hover:text-navy dark:text-primary-darkMode dark:hover:text-secondary group-hover:text-navy dark:group-hover:text-secondary">
                      Read more
                    </span>
                    {post.publishedAt && (
                      <span className="text-xs text-slate-500">{format(new Date(post.publishedAt), "MMM d")}</span>
                    )}
                  </div>
                </div>
              </article>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
