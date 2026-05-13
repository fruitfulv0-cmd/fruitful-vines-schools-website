import { notFound } from "next/navigation";
import Image from "next/image";
import { format } from "date-fns";
import { blogService } from "@/blog/service/blogService";
import NotionRenderer from "@/components/blog/NotionRenderer";
import type { Metadata } from "next";
import { shouldBypassImageOptimization } from "@/components/blog/imageHosts";

export const revalidate = 900;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await blogService.getPostBySlug(slug).catch(() => null);
  if (!post) return { title: "Not Found" };
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: { images: post.thumbnailUrl ? [post.thumbnailUrl] : [] },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await blogService.getPostBySlug(slug).catch(() => null);
  if (!post) notFound();

  const blocks = post.contentBlocks || [];
  const skipImageUrl = post.thumbnailSource === "body-image" ? post.thumbnailUrl : null;
  const skipFirstImage = post.thumbnailSource === "body-image";

  return (
    <article className="container mx-auto px-4 py-16 max-w-3xl">
      {/* Cover */}
      {post.thumbnailUrl && (
        <div className="relative w-full h-64 md:h-96 rounded-2xl overflow-hidden mb-10 bg-white">
          <Image
            src={post.thumbnailUrl}
            alt={post.title}
            fill
            className={post.thumbnailSource === "explicit" ? "object-cover" : "object-contain p-3"}
            priority
            unoptimized={shouldBypassImageOptimization(post.thumbnailUrl)}
          />
        </div>
      )}

      {/* Tags */}
      {post.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="bg-primary/10 text-primary text-xs font-semibold px-3 py-1 rounded-full"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Title */}
      <h1 className="text-3xl md:text-5xl font-display font-bold text-navy dark:text-white mb-4 leading-tight">
        {post.title}
      </h1>

      {/* Meta */}
      <div className="flex items-center gap-4 text-sm text-muted-light dark:text-muted-dark mb-10 pb-6 border-b border-gray-200 dark:border-gray-700">
        <span>{post.author}</span>
        {post.publishedAt && (
          <span>{format(new Date(post.publishedAt), "MMMM d, yyyy")}</span>
        )}
      </div>

      {/* Content */}
      <NotionRenderer
        blocks={blocks}
        skipImageUrl={skipImageUrl}
        skipFirstImage={skipFirstImage}
        pageTitle={post.title}
      />
    </article>
  );
}
